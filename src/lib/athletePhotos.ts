import { useEffect, useState } from "react";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from "firebase/firestore";
import { getDb, isFirebaseConfigured } from "./firebase";
import { resizeToJpeg } from "./carousel";

/** Fotos de campeonato enviadas pelo atleta ou responsável: students/{id}/photos/p1 ... p4. */
export const ATHLETE_PHOTO_SLOTS = 4;
const MAX_SIDE = 900;
const MAX_DATA_URL_CHARS = 100000;

export type AthletePhotoStatus = "pendente" | "aprovada" | "oculta";

export interface AthletePhoto {
  slot: number;
  dataUrl: string;
  caption: string;
  status: AthletePhotoStatus;
}

const slotId = (slot: number) => `p${slot}`;

export function fileToAthletePhoto(file: File): Promise<string> {
  return resizeToJpeg(file, MAX_SIDE, MAX_DATA_URL_CHARS);
}

function parse(snapshot: Awaited<ReturnType<typeof getDocs>>): AthletePhoto[] {
  const list: AthletePhoto[] = [];
  snapshot.forEach((item) => {
    const match = /^p([1-4])$/.exec(item.id);
    const data = item.data() as { dataUrl?: unknown; caption?: unknown; status?: unknown };
    if (
      match &&
      typeof data.dataUrl === "string" &&
      data.dataUrl.startsWith("data:image/jpeg;base64,") &&
      (data.status === "pendente" || data.status === "aprovada" || data.status === "oculta")
    ) {
      list.push({
        slot: Number(match[1]),
        dataUrl: data.dataUrl,
        caption: typeof data.caption === "string" ? data.caption : "",
        status: data.status,
      });
    }
  });
  return list.sort((a, b) => a.slot - b.slot);
}

/** Fotos publicadas (a regra só deixa ler as aprovadas de perfis aprovados). */
export async function fetchApprovedAthletePhotos(studentId: string): Promise<AthletePhoto[]> {
  const q = query(
    collection(getDb(), "students", studentId, "photos"),
    where("status", "==", "aprovada")
  );
  return parse(await getDocs(q));
}

/** Todas as fotos do atleta (só dono, professor da unidade e administrador conseguem ler). */
export async function fetchAllAthletePhotos(studentId: string): Promise<AthletePhoto[]> {
  return parse(await getDocs(collection(getDb(), "students", studentId, "photos")));
}

/** Hook do perfil público: devolve as fotos aprovadas do atleta. */
export function useApprovedAthletePhotos(studentId: string): AthletePhoto[] {
  const [state, setState] = useState<{ id: string; photos: AthletePhoto[] }>({ id: "", photos: [] });

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    let cancelled = false;
    fetchApprovedAthletePhotos(studentId)
      .then((photos) => {
        if (!cancelled) setState({ id: studentId, photos });
      })
      .catch(() => {
        // Sem permissão ou sem conexão: o perfil mostra só as fotos fixas.
      });
    return () => {
      cancelled = true;
    };
  }, [studentId]);

  return state.id === studentId ? state.photos : [];
}

/** Envia (ou troca) uma foto: fica "pendente" até a equipe aprovar. */
export async function saveAthletePhoto(
  studentId: string,
  slot: number,
  dataUrl: string,
  caption: string,
  uid: string
): Promise<void> {
  const db = getDb();
  const batch = writeBatch(db);
  batch.set(doc(db, "students", studentId, "photos", slotId(slot)), {
    dataUrl,
    caption: caption.trim().slice(0, 120),
    status: "pendente",
    consentAccepted: true,
    ownerUid: uid,
    updatedAt: serverTimestamp(),
  });
  batch.update(doc(db, "students", studentId), { photosPending: true });
  await batch.commit();
}

export async function deleteAthletePhoto(studentId: string, slot: number): Promise<void> {
  await deleteDoc(doc(getDb(), "students", studentId, "photos", slotId(slot)));
}

/** Professor ou administrador: aprova, oculta ou volta a "pendente". */
export async function reviewAthletePhoto(
  studentId: string,
  slot: number,
  status: AthletePhotoStatus,
  clearPendingFlag: boolean
): Promise<void> {
  const db = getDb();
  const batch = writeBatch(db);
  batch.update(doc(db, "students", studentId, "photos", slotId(slot)), { status });
  if (clearPendingFlag) batch.update(doc(db, "students", studentId), { photosPending: false });
  await batch.commit();
}

export async function clearPhotosPending(studentId: string): Promise<void> {
  const db = getDb();
  const batch = writeBatch(db);
  batch.update(doc(db, "students", studentId), { photosPending: false });
  await batch.commit();
}
