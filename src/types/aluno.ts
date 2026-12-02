export type UserRole = "visitor" | "student" | "guardian" | "professor" | "admin";

export type AchievementType = "graduacao" | "campeonato" | "marco";

export interface TimelineMilestone {
  id: string;
  period: string;
  type: AchievementType;
  title: string;
  description: string;
  authorized: boolean;
}

export interface StudentProfile {
  id: string;
  /** Uid de quem cadastrou (o próprio atleta adulto ou o responsável legal). */
  ownerUid?: string;
  displayNameOrNickname: string;
  avatarOrPhotoUrl?: string;
  useAvatarInsteadOfPhoto: boolean;
  isMinor: boolean;
  guardianApprovalStatus?: "pendente" | "aprovado" | "ajustar";
  unitName: string;
  classGroup: string;
  assignedProfessorId?: string;
  trainingDuration: string;
  /** Início dos treinos no formato AAAA-MM; o tempo de treino é calculado a partir dele. */
  trainingStartDate?: string;
  /** Faixa informada pelo atleta e confirmada pelo professor na aprovação. */
  belt?: string;
  initialGoal: string;
  storyBeforeAcademy?: string;
  motivationToStart: string;
  mainChallenges?: string;
  nextGoals: string;
  milestones: TimelineMilestone[];
  achievementsSummary: string[];
  beforeAfterAuthorized: boolean;
  beforeAfterNotes?: string;
  studentTestimonial?: string;
  professorTestimonial?: string;
  lgpdConsentAccepted: boolean;
  moderationStatus: "rascunho" | "aguardando_aprovacao" | "aprovado" | "ajustar" | "oculto";
  approvedBy?: string;
  /** Motivo do pedido de ajuste feito pelo professor (aparece para quem cadastrou). */
  reviewNote?: string;
  /** Professor conferiu o Termo de Autorização assinado (obrigatório para menores). */
  termVerified?: boolean;
}
