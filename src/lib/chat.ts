import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import type { Timestamp } from "firebase/firestore";
import { getDb } from "./firebase";
import { CHAT_CONSENT_VERSION } from "./consent";

/** Participantes do chat da academia (chatMembers/{uid}). Os dados pessoais só o dono e a equipe leem. */
const COLLECTION = "chatMembers";

export type ChatMemberStatus = "pendente" | "aprovado" | "recusado" | "banido";
export type ChatMemberKind = "adulto" | "menor-supervisionado";

export interface ChatMember {
  uid: string;
  fullName: string;
  nickname: string;
  kind: ChatMemberKind;
  studentName: string;
  status: ChatMemberStatus;
  requestedAt: Date | null;
  reviewNote: string;
}

const NICKNAME_PATTERN = /^[\p{L}\p{N}][\p{L}\p{N} ._-]{1,19}$/u;

export function isValidNickname(nickname: string): boolean {
  return NICKNAME_PATTERN.test(nickname.trim());
}

function toMember(uid: string, data: Record<string, unknown>): ChatMember | null {
  const status = data.status;
  const kind = data.kind;
  if (
    (status !== "pendente" && status !== "aprovado" && status !== "recusado" && status !== "banido") ||
    (kind !== "adulto" && kind !== "menor-supervisionado")
  ) {
    return null;
  }
  const requested = data.requestedAt as Timestamp | undefined;
  return {
    uid,
    fullName: typeof data.fullName === "string" ? data.fullName : "",
    nickname: typeof data.nickname === "string" ? data.nickname : "",
    kind,
    studentName: typeof data.studentName === "string" ? data.studentName : "",
    status,
    requestedAt: requested && typeof requested.toDate === "function" ? requested.toDate() : null,
    reviewNote: typeof data.reviewNote === "string" ? data.reviewNote : "",
  };
}

export async function fetchMyChatMember(uid: string): Promise<ChatMember | null> {
  const snapshot = await getDoc(doc(getDb(), COLLECTION, uid));
  return snapshot.exists() ? toMember(uid, snapshot.data()) : null;
}

export interface ChatRequestInput {
  fullName: string;
  nickname: string;
  kind: ChatMemberKind;
  studentName: string;
}

export async function requestChatAccess(uid: string, input: ChatRequestInput): Promise<void> {
  await setDoc(doc(getDb(), COLLECTION, uid), {
    uid,
    fullName: input.fullName.trim(),
    nickname: input.nickname.trim(),
    kind: input.kind,
    studentName: input.studentName.trim(),
    consentAccepted: true,
    consentVersion: CHAT_CONSENT_VERSION,
    status: "pendente",
    requestedAt: serverTimestamp(),
  });
}

export async function cancelChatRequest(uid: string): Promise<void> {
  await deleteDoc(doc(getDb(), COLLECTION, uid));
}

// ---------------------------------------------------------------
// Equipe (professores e administrador)
// ---------------------------------------------------------------

export async function fetchChatMembers(): Promise<ChatMember[]> {
  const snapshot = await getDocs(collection(getDb(), COLLECTION));
  const list: ChatMember[] = [];
  snapshot.forEach((item) => {
    const member = toMember(item.id, item.data());
    if (member) list.push(member);
  });
  return list.sort((a, b) => (b.requestedAt?.getTime() ?? 0) - (a.requestedAt?.getTime() ?? 0));
}

export async function reviewChatMember(
  uid: string,
  status: ChatMemberStatus,
  staffUid: string
): Promise<void> {
  await updateDoc(doc(getDb(), COLLECTION, uid), { status, reviewedBy: staffUid });
}
