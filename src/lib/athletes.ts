import { useCallback, useEffect, useState } from "react";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from "firebase/firestore";
import type { Timestamp } from "firebase/firestore";
import { getDb, isFirebaseConfigured } from "./firebase";
import type { UserProfile } from "./authContext";
import type { AchievementType, Placement, StudentProfile } from "../types/aluno";
import { clampStripes } from "./belts";
import { CONSENT_VERSION } from "./consent";
import { formatTrainingTime, monthsSince } from "./training";

export const UNITS = ["Campos Elíseos", "Jardim Primavera"] as const;
export const CLASS_GROUPS = ["Infantojuvenil", "Adulto"] as const;

export const STATUS_LABELS: Record<StudentProfile["moderationStatus"], string> = {
  rascunho: "Rascunho",
  aguardando_aprovacao: "Aguardando aprovação",
  ajustar: "Ajuste solicitado",
  aprovado: "Publicado",
  oculto: "Oculto",
};

export interface MilestoneInput {
  id: string;
  period: string;
  type: AchievementType;
  title: string;
  description: string;
}

export interface CompetitionInput {
  id: string;
  year: string;
  name: string;
  category: string;
  placement: Placement;
}

export interface CourseInput {
  id: string;
  year: string;
  title: string;
}

/** Tudo o que o atleta (ou responsável) preenche no formulário. */
export interface AthleteFormValues {
  isMinor: boolean;
  displayNameOrNickname: string;
  unitName: string;
  classGroup: string;
  belt: string;
  /** Graus da faixa (0 a 4; até 6 na faixa preta). */
  stripes: number;
  /** AAAA-MM */
  trainingStartDate: string;
  initialGoal: string;
  motivationToStart: string;
  storyBeforeAcademy: string;
  mainChallenges: string;
  nextGoals: string;
  studentTestimonial: string;
  playStyle: string;
  milestones: MilestoneInput[];
  competitions: CompetitionInput[];
  courses: CourseInput[];
  /** WhatsApp ou e-mail de quem cadastrou (área privada). */
  contact: string;
  /** Nome completo do responsável legal (só para menores; área privada). */
  guardianName: string;
  consentAccepted: boolean;
}

/** Dados privados, visíveis só para quem cadastrou e para a equipe da unidade. */
export interface AthletePrivate {
  ownerUid: string;
  unitName: string;
  contact: string;
  guardianName?: string;
  termDeclared?: boolean;
  consentVersion?: string;
  consentAcceptedAt?: Timestamp;
}

function toStudent(id: string, data: Record<string, unknown>): StudentProfile {
  return { ...(data as Omit<StudentProfile, "id">), id };
}

function sortByName(items: StudentProfile[]): StudentProfile[] {
  return [...items].sort((a, b) =>
    a.displayNameOrNickname.localeCompare(b.displayNameOrNickname, "pt-BR")
  );
}

/** Converte um perfil salvo de volta para os valores do formulário (edição). */
export function toFormValues(student: StudentProfile, priv: AthletePrivate | null): AthleteFormValues {
  return {
    isMinor: student.isMinor,
    displayNameOrNickname: student.displayNameOrNickname,
    unitName: student.unitName,
    classGroup: student.classGroup,
    belt: student.belt ?? "Branca",
    stripes: clampStripes(student.belt, student.stripes),
    trainingStartDate: student.trainingStartDate ?? "",
    initialGoal: student.initialGoal,
    motivationToStart: student.motivationToStart,
    storyBeforeAcademy: student.storyBeforeAcademy ?? "",
    mainChallenges: student.mainChallenges ?? "",
    nextGoals: student.nextGoals,
    studentTestimonial: student.studentTestimonial ?? "",
    playStyle: student.playStyle ?? "",
    milestones: student.milestones.map((m) => ({
      id: m.id,
      period: m.period,
      type: m.type,
      title: m.title,
      description: m.description,
    })),
    competitions: (student.competitions ?? []).map((c) => ({
      id: c.id,
      year: c.year,
      name: c.name,
      category: c.category,
      placement: c.placement,
    })),
    courses: (student.courses ?? []).map((c) => ({ id: c.id, year: c.year, title: c.title })),
    contact: priv?.contact ?? "",
    guardianName: priv?.guardianName ?? "",
    // O aceite precisa ser confirmado de novo a cada envio.
    consentAccepted: false,
  };
}

type SubmitStatus = "rascunho" | "aguardando_aprovacao";

export function buildStudentPayload(
  values: AthleteFormValues,
  ownerUid: string,
  status: SubmitStatus
): Record<string, unknown> {
  const months = monthsSince(values.trainingStartDate);
  const milestones = values.milestones
    .filter((m) => m.title.trim() !== "")
    .slice(0, 8)
    .map((m) => ({
      id: m.id,
      period: m.period.trim(),
      type: m.type,
      title: m.title.trim(),
      description: m.description.trim(),
      authorized: true,
    }));

  const payload: Record<string, unknown> = {
    ownerUid,
    displayNameOrNickname: values.displayNameOrNickname.trim(),
    useAvatarInsteadOfPhoto: true,
    isMinor: values.isMinor,
    unitName: values.unitName,
    classGroup: values.classGroup,
    belt: values.belt,
    stripes: clampStripes(values.belt, values.stripes),
    trainingStartDate: values.trainingStartDate,
    trainingDuration: months === null ? "" : formatTrainingTime(months),
    initialGoal: values.initialGoal.trim(),
    motivationToStart: values.motivationToStart.trim(),
    storyBeforeAcademy: values.storyBeforeAcademy.trim(),
    mainChallenges: values.mainChallenges.trim(),
    nextGoals: values.nextGoals.trim(),
    studentTestimonial: values.studentTestimonial.trim(),
    playStyle: values.playStyle.trim(),
    milestones,
    competitions: values.competitions
      .filter((c) => c.name.trim() !== "")
      .slice(0, 12)
      .map((c) => ({
        id: c.id,
        year: c.year.trim(),
        name: c.name.trim(),
        category: c.category.trim(),
        placement: c.placement,
      })),
    courses: values.courses
      .filter((c) => c.title.trim() !== "")
      .slice(0, 8)
      .map((c) => ({ id: c.id, year: c.year.trim(), title: c.title.trim() })),
    achievementsSummary: milestones.slice(0, 5).map((m) => m.title),
    beforeAfterAuthorized: false,
    lgpdConsentAccepted: values.consentAccepted,
    moderationStatus: status,
  };

  // A aprovação do responsável nunca é declarada pelo próprio cadastro.
  // Ela será registrada pela equipe após conferir o termo assinado.
  return payload;
}

/**
 * Cria ou atualiza o cadastro privado/moderável e os dados privados no mesmo envio.
 * A projeção pública só é criada pela equipe no momento da aprovação.
 * Devolve o id do perfil.
 */
export async function saveAthlete(params: {
  id?: string;
  ownerUid: string;
  values: AthleteFormValues;
  submitForReview: boolean;
}): Promise<string> {
  const db = getDb();
  const { id, ownerUid, values, submitForReview } = params;
  const status: SubmitStatus = submitForReview ? "aguardando_aprovacao" : "rascunho";

  const studentRef = id ? doc(db, "students", id) : doc(collection(db, "students"));
  const payload = buildStudentPayload(values, ownerUid, status);

  const privateData: Record<string, unknown> = {
    ownerUid,
    unitName: values.unitName,
    contact: values.contact.trim(),
  };
  if (values.isMinor) {
    privateData.guardianName = values.guardianName.trim();
    privateData.termDeclared = values.consentAccepted;
  }
  if (values.consentAccepted) {
    privateData.consentVersion = CONSENT_VERSION;
    privateData.consentAcceptedAt = serverTimestamp();
  }

  const batch = writeBatch(db);
  const publicRef = doc(db, "studentsPublic", studentRef.id);
  if (id) {
    // ownerUid e isMinor não mudam depois que o perfil é criado.
    const editable = { ...payload };
    delete editable.ownerUid;
    delete editable.isMinor;
    batch.update(studentRef, editable);
    // Qualquer edição retira a projeção pública até nova aprovação.
    batch.delete(publicRef);
  } else {
    batch.set(studentRef, payload);
  }
  // Merge preserva o histórico de consentimento quando o formulário é editado
  // sem um novo aceite; um novo aceite grava versão e timestamp do servidor.
  batch.set(doc(db, "athletePrivate", studentRef.id), privateData, { merge: true });
  await batch.commit();
  return studentRef.id;
}

/** Quem cadastrou pode ocultar o próprio perfil do site (a qualquer momento). */
export async function hideOwnAthlete(studentId: string): Promise<void> {
  const db = getDb();
  const batch = writeBatch(db);
  batch.update(doc(db, "students", studentId), { moderationStatus: "oculto" });
  batch.delete(doc(db, "studentsPublic", studentId));
  await batch.commit();
}

/** Exclui o perfil e os dados privados (direito de exclusão do titular). */
export async function deleteAthlete(studentId: string): Promise<void> {
  const db = getDb();
  const batch = writeBatch(db);
  batch.delete(doc(db, "students", studentId));
  batch.delete(doc(db, "athletePrivate", studentId));
  batch.delete(doc(db, "studentsPublic", studentId));
  await batch.commit();
}

export async function getAthletePrivate(studentId: string): Promise<AthletePrivate | null> {
  const snapshot = await getDoc(doc(getDb(), "athletePrivate", studentId));
  return snapshot.exists() ? (snapshot.data() as AthletePrivate) : null;
}

interface ListState {
  /** Identifica a consulta que gerou estes dados (para saber se ainda está carregando). */
  key: string;
  items: StudentProfile[];
  error: string | null;
}

/** Perfis cadastrados pelo usuário logado. */
export function useMyAthletes(uid: string | null) {
  const [state, setState] = useState<ListState>({ key: "", items: [], error: null });
  const [version, setVersion] = useState(0);
  const key = `${uid ?? ""}:${version}`;

  useEffect(() => {
    if (!isFirebaseConfigured || !uid) return;
    let cancelled = false;
    getDocs(query(collection(getDb(), "students"), where("ownerUid", "==", uid)))
      .then((snapshot) => {
        if (cancelled) return;
        setState({
          key,
          items: sortByName(snapshot.docs.map((item) => toStudent(item.id, item.data()))),
          error: null,
        });
      })
      .catch((error) => {
        console.warn("Não foi possível carregar seus atletas:", error);
        if (cancelled) return;
        setState({ key, items: [], error: "Não foi possível carregar seus atletas agora." });
      });
    return () => {
      cancelled = true;
    };
  }, [uid, key]);

  const reload = useCallback(() => setVersion((value) => value + 1), []);
  const loading = Boolean(uid) && state.key !== key;
  return { items: state.items, error: state.error, loading, reload };
}

/** O que o professor/ADM precisa para listar a fila (null = sem permissão ou sem unidade). */
export function reviewScope(profile: UserProfile | null): "all" | string | null {
  if (profile?.role === "admin") return "all";
  if (profile?.role === "professor" && profile.unit) return profile.unit;
  return null;
}

/** Perfis enviados para revisão (professor: só da sua unidade; ADM: todos). */
export function useReviewList(profile: UserProfile | null) {
  const [state, setState] = useState<ListState>({ key: "", items: [], error: null });
  const [version, setVersion] = useState(0);
  const scope = reviewScope(profile);
  const key = `${scope ?? ""}:${version}`;

  useEffect(() => {
    if (!isFirebaseConfigured || scope === null) return;
    let cancelled = false;
    const base = collection(getDb(), "students");
    const q = scope === "all" ? query(base) : query(base, where("unitName", "==", scope));
    getDocs(q)
      .then((snapshot) => {
        if (cancelled) return;
        const items = snapshot.docs
          .map((item) => toStudent(item.id, item.data()))
          .filter((item) => item.moderationStatus !== "rascunho");
        setState({ key, items: sortByName(items), error: null });
      })
      .catch((error) => {
        console.warn("Não foi possível carregar a fila de revisão:", error);
        if (cancelled) return;
        setState({ key, items: [], error: "Não foi possível carregar a fila agora." });
      });
    return () => {
      cancelled = true;
    };
  }, [scope, key]);

  const reload = useCallback(() => setVersion((value) => value + 1), []);
  const loading = scope !== null && state.key !== key;
  return { items: state.items, error: state.error, loading, reload };
}

export type ReviewDecision =
  | {
      kind: "aprovar";
      approverName: string;
      belt: string;
      stripes: number;
      termVerified: boolean;
    }
  | { kind: "ajustar"; note: string }
  | { kind: "ocultar" };

function buildPublicProfile(data: Record<string, unknown>): Record<string, unknown> {
  return {
    displayNameOrNickname: data.displayNameOrNickname,
    useAvatarInsteadOfPhoto: data.useAvatarInsteadOfPhoto,
    unitName: data.unitName,
    classGroup: data.classGroup,
    trainingDuration: data.trainingDuration,
    trainingStartDate: data.trainingStartDate,
    belt: data.belt,
    stripes: data.stripes ?? 0,
    playStyle: data.playStyle ?? "",
    competitions: data.competitions ?? [],
    courses: data.courses ?? [],
    initialGoal: data.initialGoal,
    motivationToStart: data.motivationToStart,
    storyBeforeAcademy: data.storyBeforeAcademy,
    mainChallenges: data.mainChallenges,
    nextGoals: data.nextGoals,
    studentTestimonial: data.studentTestimonial,
    milestones: data.milestones,
    achievementsSummary: data.achievementsSummary,
  };
}

/** Aplica a decisão do professor/ADM sobre um perfil. */
export async function reviewAthlete(studentId: string, decision: ReviewDecision): Promise<void> {
  const db = getDb();
  const ref = doc(db, "students", studentId);
  const publicRef = doc(db, "studentsPublic", studentId);
  const snapshot = await getDoc(ref);
  if (!snapshot.exists()) throw new Error("Perfil não encontrado.");

  const batch = writeBatch(db);
  if (decision.kind === "aprovar") {
    const updates = {
      moderationStatus: "aprovado",
      approvedBy: decision.approverName,
      reviewNote: "",
      termVerified: decision.termVerified,
      guardianApprovalStatus: "aprovado",
      belt: decision.belt,
      stripes: clampStripes(decision.belt, decision.stripes),
    };
    batch.update(ref, updates);
    batch.set(publicRef, buildPublicProfile({ ...snapshot.data(), ...updates }));
  } else if (decision.kind === "ajustar") {
    batch.update(ref, { moderationStatus: "ajustar", reviewNote: decision.note.trim() });
    batch.delete(publicRef);
  } else {
    batch.update(ref, { moderationStatus: "oculto" });
    batch.delete(publicRef);
  }
  await batch.commit();
}
