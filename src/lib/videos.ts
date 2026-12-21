import { useEffect, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  setDoc,
  writeBatch,
} from "firebase/firestore";
import { getDb, isFirebaseConfigured } from "./firebase";

/** Vídeos de treino: o site guarda só o link do YouTube (o vídeo fica no YouTube). */
const COLLECTION = "videos";

export const VIDEO_CATEGORIES = [
  { value: "jiu-jitsu", label: "Jiu-Jitsu" },
  { value: "grappling", label: "Grappling" },
  { value: "muay-thai", label: "Muay Thai" },
  { value: "infantil", label: "Infantil" },
  { value: "outros", label: "Outros" },
] as const;

export type VideoCategory = (typeof VIDEO_CATEGORIES)[number]["value"];

export function categoryLabel(value: string): string {
  return VIDEO_CATEGORIES.find((item) => item.value === value)?.label ?? "Outros";
}

export interface TrainingVideo {
  id: string;
  title: string;
  youtubeId: string;
  category: VideoCategory;
  order: number;
}

const ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

/** Aceita links do YouTube (watch, youtu.be, shorts, embed, live) ou o código de 11 caracteres. */
export function extractYoutubeId(input: string): string | null {
  const text = input.trim();
  if (ID_PATTERN.test(text)) return text;

  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
  } catch {
    return null;
  }

  const host = url.hostname.replace(/^www\.|^m\./, "");
  let candidate: string | null = null;
  if (host === "youtu.be") {
    candidate = url.pathname.split("/")[1] ?? null;
  } else if (host === "youtube.com" || host === "youtube-nocookie.com" || host === "music.youtube.com") {
    if (url.pathname === "/watch") {
      candidate = url.searchParams.get("v");
    } else {
      const match = /^\/(?:shorts|embed|live|v)\/([^/?#]+)/.exec(url.pathname);
      candidate = match ? match[1] : null;
    }
  }
  return candidate && ID_PATTERN.test(candidate) ? candidate : null;
}

let cache: TrainingVideo[] | null = null;

export function setVideosCache(list: TrainingVideo[] | null): void {
  cache = list;
}

export async function fetchVideos(): Promise<TrainingVideo[]> {
  const snapshot = await getDocs(collection(getDb(), COLLECTION));
  const list: TrainingVideo[] = [];
  snapshot.forEach((item) => {
    const data = item.data() as Record<string, unknown>;
    if (
      typeof data.title === "string" &&
      typeof data.youtubeId === "string" &&
      ID_PATTERN.test(data.youtubeId) &&
      VIDEO_CATEGORIES.some((category) => category.value === data.category)
    ) {
      list.push({
        id: item.id,
        title: data.title,
        youtubeId: data.youtubeId,
        category: data.category as VideoCategory,
        order: typeof data.order === "number" ? data.order : 0,
      });
    }
  });
  return list.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
}

/** Lista de vídeos para a página pública. `loading` fica true até a primeira resposta. */
export function useVideos(): { videos: TrainingVideo[]; loading: boolean } {
  const [state, setState] = useState<{ videos: TrainingVideo[]; loading: boolean }>(() => ({
    videos: cache ?? [],
    loading: isFirebaseConfigured && cache === null,
  }));

  useEffect(() => {
    if (!isFirebaseConfigured || cache) return;
    let cancelled = false;
    fetchVideos()
      .then((list) => {
        cache = list;
        if (!cancelled) setState({ videos: list, loading: false });
      })
      .catch(() => {
        if (!cancelled) setState({ videos: [], loading: false });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}

// ---------------------------------------------------------------
// Ações do administrador
// ---------------------------------------------------------------

function payload(
  video: { title: string; youtubeId: string; category: VideoCategory; order: number },
  uid: string
) {
  return {
    title: video.title.trim().slice(0, 100),
    youtubeId: video.youtubeId,
    category: video.category,
    order: video.order,
    updatedBy: uid,
    updatedAt: serverTimestamp(),
  };
}

export async function addVideo(
  video: { title: string; youtubeId: string; category: VideoCategory },
  nextOrder: number,
  uid: string
): Promise<void> {
  await addDoc(collection(getDb(), COLLECTION), payload({ ...video, order: nextOrder }, uid));
}

export async function updateVideo(video: TrainingVideo, uid: string): Promise<void> {
  await setDoc(doc(getDb(), COLLECTION, video.id), payload(video, uid));
}

export async function deleteVideo(id: string): Promise<void> {
  await deleteDoc(doc(getDb(), COLLECTION, id));
}

/** Troca a posição de dois vídeos vizinhos. */
export async function swapVideos(a: TrainingVideo, b: TrainingVideo, uid: string): Promise<void> {
  const db = getDb();
  const batch = writeBatch(db);
  batch.set(doc(db, COLLECTION, a.id), payload({ ...a, order: b.order }, uid));
  batch.set(doc(db, COLLECTION, b.id), payload({ ...b, order: a.order }, uid));
  await batch.commit();
}
