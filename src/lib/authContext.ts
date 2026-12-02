import { createContext, useContext } from "react";
import type { User } from "firebase/auth";

/** Papéis suportados pelo app (mesmo domínio de src/types/aluno.ts). */
export type AppRole = "student" | "guardian" | "professor" | "admin";

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  role: AppRole;
  /** Código usado em StudentProfile.assignedProfessorId (ex.: "prof-cesar"). */
  professorCode?: string;
  /** Unidade do professor (ex.: "Campos Elíseos"); definida só pelo ADM no Firestore. */
  unit?: string;
}

export interface AuthContextValue {
  /** false enquanto a sessão inicial está sendo resolvida. */
  ready: boolean;
  user: User | null;
  profile: UserProfile | null;
  error: string | null;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth precisa estar dentro de <AuthProvider>.");
  return context;
}
