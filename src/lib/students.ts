import { useCallback, useEffect, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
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

const COLLECTION = "students";

function isModerator(profile: UserProfile | null): boolean {
  return profile?.role === "professor" || profile?.role === "admin";
}

function toStudent(id: string, data: Record<string, unknown>): StudentProfile {
  return { ...(data as Omit<StudentProfile, "id">), id };
}

export function useStudents(profile: UserProfile | null) {
  const [students, setStudents] = useState<StudentProfile[]>(INITIAL_STUDENTS);
  const [source, setSource] = useState<StudentsSource>("mock");
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [notice, setNotice] = useState<string | null>(null);

  const moderator = isModerator(profile);
  const uid = profile?.uid ?? null;

  useEffect(() => {
    if (!isFirebaseConfigured) return; // sem .env: permanece no modo demonstração

    const db = getDb();
    // Público enxerga apenas perfis aprovados; professores/ADM veem a coleção inteira.
    const base = collection(db, COLLECTION);
    const q = moderator
      ? query(base)
      : query(
          base,
          where("moderationStatus", "==", "aprovado"),
          where("lgpdConsentAccepted", "==", true)
        );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        if (snapshot.empty) {
          // Coleção ainda não populada: mantém os dados de demonstração locais.
          setSource("mock");
          // Aviso técnico só para a equipe; o público vê os exemplos com o aviso do rodapé.
          setNotice(
            moderator
              ? "Ainda não há atletas cadastrados no banco de dados. Os perfis exibidos são exemplos fictícios."
              : null
          );
        } else {
          setStudents(snapshot.docs.map((item) => toStudent(item.id, item.data())));
          setSource("firestore");
          setNotice(null);
        }
        setLoading(false);
      },
      (error) => {
        console.warn("Firestore indisponível, usando dados locais:", error);
        setSource("mock");
        setNotice(
          moderator
            ? "Não foi possível ler o Firestore (verifique as regras e o banco de dados). Exibindo dados locais de demonstração."
            : null
        );
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [moderator, uid]);

  const persistPatch = useCallback(
    (studentId: string, patch: Partial<StudentProfile>) => {
      if (!isFirebaseConfigured || source !== "firestore") return;
      updateDoc(doc(getDb(), COLLECTION, studentId), patch).catch((error) => {
        console.warn("Falha ao gravar no Firestore:", error);
        setNotice("Falha ao salvar no Firestore. Verifique as regras de acesso.");
      });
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
      if (!isFirebaseConfigured || source !== "firestore") return;
      deleteDoc(doc(getDb(), COLLECTION, studentId)).catch((error) => {
        console.warn("Falha ao excluir no Firestore:", error);
        setNotice("Falha ao excluir o registro no Firestore.");
      });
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

  /** Publica os perfis de demonstração no Firestore (exige perfil professor/ADM). */
  const publishDemoStudents = useCallback(async (): Promise<void> => {
    const db = getDb();
    const batch = writeBatch(db);
    for (const student of INITIAL_STUDENTS) {
      const ref = doc(collection(db, COLLECTION));
      const { id: _id, ...payload } = student;
      batch.set(ref, payload);
    }
    await batch.commit();
  }, []);

  return {
    students,
    source,
    loading,
    notice,
    patchStudent,
    removeStudent,
    createTrialRequest,
    createPrivacyRequest,
    publishDemoStudents,
  };
}
