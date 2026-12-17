import { useCallback, useEffect, useState } from "react";
import {
  addDoc,
  collection,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { getDb, isFirebaseConfigured } from "./firebase";
import type { UserProfile } from "./authContext";
import type { StudentProfile } from "../types/aluno";
import { INITIAL_STUDENTS } from "../data/mockAlunos";

/** "firestore" = dados reais; "mock" = fallback local (sem .env ou coleção vazia). */
export type StudentsSource = "firestore" | "mock";

export interface TrialRequest {
  name: string;
  unit: string;
  classType: string;
  isMinor: boolean;
  guardianName?: string;
  /** WhatsApp ou telefone para a equipe responder. */
  contact: string;
  lgpdConsentAccepted: boolean;
  submittedByUid?: string;
}

export interface PrivacyRequest {
  studentId: string;
  action: "ocultar" | "excluir";
  /** Contato (WhatsApp ou e-mail) para a equipe confirmar a identidade do titular. */
  contact: string;
  requesterUid?: string;
}

const COLLECTION = "studentsPublic";

function isModerator(profile: UserProfile | null): boolean {
  return profile?.role === "professor" || profile?.role === "admin";
}

function toStudent(id: string, data: Record<string, unknown>): StudentProfile {
  // Estes campos são apenas marcadores locais exigidos pela interface antiga.
  // Não são armazenados na projeção pública nem revelam os controles internos.
  return {
    ...(data as Omit<StudentProfile, "id">),
    id,
    isMinor: false,
    lgpdConsentAccepted: true,
    moderationStatus: "aprovado",
  };
}

export function useStudents(profile: UserProfile | null) {
  const [students, setStudents] = useState<StudentProfile[]>(
    isFirebaseConfigured ? [] : INITIAL_STUDENTS
  );
  const [source, setSource] = useState<StudentsSource>("mock");
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [notice, setNotice] = useState<string | null>(null);

  const moderator = isModerator(profile);
  const uid = profile?.uid ?? null;

  useEffect(() => {
    if (!isFirebaseConfigured) return; // sem .env: permanece no modo demonstração

    const db = getDb();
    // A vitrine consulta exclusivamente a projeção com campos permitidos.
    // A coleção students permanece privada e é usada apenas na área autenticada.
    const unsubscribe = onSnapshot(
      collection(db, COLLECTION),
      (snapshot) => {
        setStudents(snapshot.docs.map((item) => toStudent(item.id, item.data())));
        setSource("firestore");
        setNotice(
          snapshot.empty && moderator
            ? "Ainda não há perfis aprovados para exibir."
            : null
        );
        setLoading(false);
      },
      (error) => {
        console.warn("Firestore indisponível; a vitrine não exibirá dados locais:", error);
        setStudents([]);
        setSource("mock");
        setNotice(
          moderator
            ? "Não foi possível carregar a vitrine pública. Verifique a conexão e as regras do Firestore."
            : null
        );
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [moderator, uid]);

  const persistPatch = useCallback(
    (studentId: string, patch: Partial<StudentProfile>) => {
      // A coleção pública é somente leitura; alterações reais passam pelo fluxo de atletas.
      if (isFirebaseConfigured) return;
    },
    [source]
  );

  const patchStudent = useCallback(
    (studentId: string, patch: Partial<StudentProfile>) => {
      setStudents((prev) =>
        prev.map((item) => (item.id === studentId ? { ...item, ...patch } : item))
      );
      persistPatch(studentId, patch);
    },
    [persistPatch]
  );

  const removeStudent = useCallback(
    (studentId: string) => {
      setStudents((prev) => prev.filter((item) => item.id !== studentId));
      // A exclusão real deve remover origem, dados privados e projeção no mesmo batch.
      if (isFirebaseConfigured) return;
    },
    [source]
  );

  const createTrialRequest = useCallback(
    async (request: TrialRequest): Promise<void> => {
      if (!isFirebaseConfigured) return; // modo demonstração local
      const { guardianName, ...rest } = request;
      await addDoc(collection(getDb(), "trialRequests"), {
        ...rest,
        // O Firestore recusa campos "undefined": só envia o responsável quando existir.
        ...(guardianName ? { guardianName } : {}),
        submittedByUid: uid ?? null,
        createdAt: serverTimestamp(),
      });
    },
    [uid]
  );

  const createPrivacyRequest = useCallback(
    async (request: PrivacyRequest): Promise<void> => {
      if (!isFirebaseConfigured) return;
      await addDoc(collection(getDb(), "privacyRequests"), {
        ...request,
        requesterUid: uid ?? null,
        createdAt: serverTimestamp(),
      });
    },
    [uid]
  );

  return {
    students,
    source,
    loading,
    notice,
    patchStudent,
    removeStudent,
    createTrialRequest,
    createPrivacyRequest,
  };
}
