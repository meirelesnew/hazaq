import { useEffect, useState } from "react";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  setDoc,
  writeBatch,
} from "firebase/firestore";
import { getDb, isFirebaseConfigured } from "./firebase";
import type { DestaqueEvento } from "../types/destaque";

/** Coleção das fotos do carrossel. Documentos fixos: slot-1 ... slot-6 (as regras só aceitam esses). */
const COLLECTION = "carouselPhotos";
export const CAROUSEL_SLOTS = 6;

/** Tamanho máximo do data URL (as regras do Firestore aceitam até 140 mil caracteres). */
const MAX_DATA_URL_CHARS = 130000;
const MAX_SIDE = 1100;
const MAX_ORIGINAL_BYTES = 20 * 1024 * 1024;

export interface CarouselPhoto {
  slot: number;
  dataUrl: string;
  alt: string;
}

const slotId = (slot: number) => `slot-${slot}`;

/** Cache da sessão: a home só busca as fotos uma vez por visita. */
let cache: CarouselPhoto[] | null = null;

export function setCarouselCache(list: CarouselPhoto[] | null): void {
  cache = list;
}

export async function fetchCarouselPhotos(): Promise<CarouselPhoto[]> {
  const snapshot = await getDocs(collection(getDb(), COLLECTION));
  const list: CarouselPhoto[] = [];
  snapshot.forEach((item) => {
    const match = /^slot-([1-6])$/.exec(item.id);
    const data = item.data() as { dataUrl?: unknown; alt?: unknown };
    if (
      match &&
      typeof data.dataUrl === "string" &&
      data.dataUrl.startsWith("data:image/jpeg;base64,")
    ) {
      list.push({
        slot: Number(match[1]),
        dataUrl: data.dataUrl,
        alt: typeof data.alt === "string" ? data.alt : "",
      });
    }
  });
  return list.sort((a, b) => a.slot - b.slot);
}

/** Fotos do carrossel para a home. Vazio = o site usa as fotos padrão do arquivo eventos.ts. */
export function useCarouselPhotos(): CarouselPhoto[] {
  const [photos, setPhotos] = useState<CarouselPhoto[]>(() => cache ?? []);

  useEffect(() => {
    if (!isFirebaseConfigured || cache) return;
    let cancelled = false;
    fetchCarouselPhotos()
      .then((list) => {
        cache = list;
        if (!cancelled) setPhotos(list);
      })
      .catch(() => {
        // Sem conexão ou sem permissão: a home segue com as fotos padrão.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return photos;
}

export function photoToDestaque(photo: CarouselPhoto): DestaqueEvento {
  return {
    id: `foto-${photo.slot}`,
    tipo: "evento",
    rotulo: "",
    titulo: "",
    descricao: "",
    ctaLabel: "",
    ctaPage: "home",
    imageUrl: photo.dataUrl,
    imageAlt: photo.alt || "Foto da equipe",
    imageFit: "conter",
    somenteImagem: true,
  };
}

// ---------------------------------------------------------------
// Ações do administrador
// ---------------------------------------------------------------

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Não foi possível abrir essa imagem."));
    image.src = url;
  });
}

/** Reduz a foto (mantém a proporção, sem cortar) e converte para JPEG leve. */
export async function resizeToJpeg(
  file: File,
  maxSide: number,
  maxChars: number
): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Escolha um arquivo de imagem (JPG, PNG ou WebP).");
  }
  if (file.size > MAX_ORIGINAL_BYTES) {
    throw new Error("A imagem é grande demais. Escolha uma de até 20 MB.");
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await loadImage(objectUrl);
    let side = Math.min(maxSide, Math.max(image.naturalWidth, image.naturalHeight));

    for (let attempt = 0; attempt < 4; attempt += 1) {
      const scale = Math.min(1, side / Math.max(image.naturalWidth, image.naturalHeight));
      const width = Math.max(1, Math.round(image.naturalWidth * scale));
      const height = Math.max(1, Math.round(image.naturalHeight * scale));

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Seu navegador não conseguiu preparar a foto.");
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, width, height);
      context.drawImage(image, 0, 0, width, height);

      // O canvas descarta os metadados da foto (inclusive a localização).
      for (let quality = 0.8; quality >= 0.45; quality -= 0.07) {
        const dataUrl = canvas.toDataURL("image/jpeg", quality);
        if (dataUrl.length <= maxChars) return dataUrl;
      }
      side = Math.round(side * 0.82);
    }
    throw new Error("Não foi possível reduzir essa foto. Tente outra.");
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function fileToCarouselPhoto(file: File): Promise<string> {
  return resizeToJpeg(file, MAX_SIDE, MAX_DATA_URL_CHARS);
}

function payload(dataUrl: string, alt: string, uid: string) {
  return { dataUrl, alt: alt.trim().slice(0, 200), updatedBy: uid, updatedAt: serverTimestamp() };
}

export async function saveCarouselPhoto(
  slot: number,
  dataUrl: string,
  alt: string,
  uid: string
): Promise<void> {
  await setDoc(doc(getDb(), COLLECTION, slotId(slot)), payload(dataUrl, alt, uid));
}

export async function deleteCarouselPhoto(slot: number): Promise<void> {
  await deleteDoc(doc(getDb(), COLLECTION, slotId(slot)));
}

/** Move a foto para o slot vizinho; se já houver foto lá, as duas trocam de lugar. */
export async function moveCarouselPhoto(
  from: CarouselPhoto,
  targetSlot: number,
  occupant: CarouselPhoto | undefined,
  uid: string
): Promise<void> {
  const db = getDb();
  const batch = writeBatch(db);
  batch.set(doc(db, COLLECTION, slotId(targetSlot)), payload(from.dataUrl, from.alt, uid));
  if (occupant) {
    batch.set(doc(db, COLLECTION, slotId(from.slot)), payload(occupant.dataUrl, occupant.alt, uid));
  } else {
    batch.delete(doc(db, COLLECTION, slotId(from.slot)));
  }
  await batch.commit();
}
