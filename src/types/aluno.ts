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

export type Placement = "ouro" | "prata" | "bronze" | "participacao";

export interface CompetitionEntry {
  id: string;
  /** Ano (texto livre curto, ex.: "2026"). */
  year: string;
  name: string;
  category: string;
  placement: Placement;
}

export interface CourseEntry {
  id: string;
  year: string;
  title: string;
}

export interface StudentProfile {
  id: string;
  /** Uid de quem cadastrou (o próprio atleta adulto ou o responsável legal). */
  ownerUid?: string;
  displayNameOrNickname: string;
  /** Foto de perfil já reduzida (data URL JPEG). Só vale quando useAvatarInsteadOfPhoto é false. */
  avatarOrPhotoUrl?: string;
  useAvatarInsteadOfPhoto: boolean;
  /** O atleta (ou o responsável, se menor) autorizou o uso da foto de perfil. */
  photoConsentAccepted?: boolean;
  /** Há fotos de galeria aguardando a aprovação da equipe (aviso para o painel). */
  photosPending?: boolean;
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
  /** Graus (listras) da faixa: 0 a 4, ou até 6 na faixa preta. */
  stripes?: number;
  /** Guarda preferida, pontos fortes e estilo de jogo. */
  playStyle?: string;
  competitions?: CompetitionEntry[];
  courses?: CourseEntry[];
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
