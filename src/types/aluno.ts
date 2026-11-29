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
  displayNameOrNickname: string;
  avatarOrPhotoUrl?: string;
  useAvatarInsteadOfPhoto: boolean;
  isMinor: boolean;
  guardianApprovalStatus?: "pendente" | "aprovado" | "ajustar";
  unitName: string;
  classGroup: string;
  assignedProfessorId?: string;
  trainingDuration: string;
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
}
