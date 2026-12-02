import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { getDb, getFirebaseAuth, isFirebaseConfigured } from "./firebase";
import { AuthContext, type AppRole, type UserProfile } from "./authContext";

const ALLOWED_ROLES: AppRole[] = ["student", "guardian", "professor", "admin"];

function toProfile(uid: string, data: Record<string, unknown> | undefined): UserProfile {
  const role = (data?.role as AppRole | undefined) ?? "student";
  return {
    uid,
    email: (data?.email as string | null) ?? null,
    displayName: (data?.displayName as string | null) ?? null,
    photoURL: (data?.photoURL as string | null) ?? null,
    role: ALLOWED_ROLES.includes(role) ? role : "student",
    professorCode:
      typeof data?.professorCode === "string" ? data.professorCode : undefined,
    unit: typeof data?.unit === "string" ? data.unit : undefined,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(!isFirebaseConfigured);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured) return;

    const auth = getFirebaseAuth();
    const db = getDb();

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);

      if (!firebaseUser) {
        setProfile(null);
        setReady(true);
        return;
      }

      try {
        const ref = doc(db, "users", firebaseUser.uid);
        const snapshot = await getDoc(ref);

        if (!snapshot.exists()) {
          // Primeiro acesso: cria o documento do usuário como "aluno".
          // Papéis professor/ADM são atribuídos depois (Console do Firebase).
          const base: Omit<UserProfile, "professorCode" | "unit"> = {
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName,
            photoURL: firebaseUser.photoURL,
            role: "student",
          };
          await setDoc(ref, { ...base, createdAt: serverTimestamp() });
          setProfile(base);
        } else {
          setProfile(toProfile(firebaseUser.uid, snapshot.data()));
        }
      } catch (err) {
        console.warn("Não foi possível carregar o perfil do usuário:", err);
        setProfile(toProfile(firebaseUser.uid, undefined));
      } finally {
        setReady(true);
      }
    });

    return unsubscribe;
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setError(null);
    if (!isFirebaseConfigured) {
      setError("Firebase não configurado: preencha o arquivo .env (veja .env.example).");
      return;
    }
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      await signInWithPopup(getFirebaseAuth(), provider);
    } catch (err) {
      const code = (err as { code?: string }).code ?? "";
      if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
        return; // usuário cancelou: não é erro
      }
      console.warn("Falha no login com Google:", err);
      setError(
        code === "auth/popup-blocked"
          ? "O navegador bloqueou a janela de login. Libere pop-ups e tente novamente."
          : "Não foi possível entrar com Google. Tente novamente."
      );
    }
  }, []);

  const logout = useCallback(async () => {
    setError(null);
    if (!isFirebaseConfigured) return;
    try {
      await signOut(getFirebaseAuth());
    } catch (err) {
      console.warn("Falha ao sair:", err);
    }
  }, []);

  const value = useMemo(
    () => ({ ready, user, profile, error, signInWithGoogle, logout }),
    [ready, user, profile, error, signInWithGoogle, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
