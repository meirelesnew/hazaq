import React, { useState } from "react";
import { useAuth } from "../lib/authContext";
import { AthletePhotoManager } from "./AthletePhotoManager";
import {
  STATUS_LABELS,
  deleteAthlete,
  getAthletePrivate,
  hideOwnAthlete,
  saveAthlete,
  toFormValues,
  useMyAthletes,
} from "../lib/athletes";
import type { AthleteFormValues } from "../lib/athletes";
import type { StudentProfile } from "../types/aluno";
import { trainingLabel } from "../lib/training";
import { beltShort } from "../lib/belts";
import { AthleteForm } from "./AthleteForm";

interface MyAthletesPageProps {
  onOpenProfile: (studentId: string) => void;
}

function emptyValues(contact: string): AthleteFormValues {
  return {
    isMinor: false,
    displayNameOrNickname: "",
    unitName: "Campos Elíseos",
    classGroup: "Adulto",
    belt: "Branca",
    stripes: 0,
    trainingStartDate: "",
    initialGoal: "",
    motivationToStart: "",
    storyBeforeAcademy: "",
    mainChallenges: "",
    nextGoals: "",
    studentTestimonial: "",
    playStyle: "",
    milestones: [],
    competitions: [],
    courses: [],
    contact,
    guardianName: "",
    consentAccepted: false,
    photoDataUrl: "",
    photoConsent: false,
  };
}

export const MyAthletesPage: React.FC<MyAthletesPageProps> = ({ onOpenProfile }) => {
  const { ready, user, profile, signInWithGoogle } = useAuth();
  const { items, loading, error, reload } = useMyAthletes(user?.uid ?? null);

  const [mode, setMode] = useState<"list" | "form">("list");
  const [editing, setEditing] = useState<StudentProfile | null>(null);
  const [initial, setInitial] = useState<AthleteFormValues | null>(null);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");
  const [message, setMessage] = useState("");
  const [photosOpenId, setPhotosOpenId] = useState<string | null>(null);

  const startCreate = () => {
    setEditing(null);
    setInitial(emptyValues(profile?.email ?? ""));
    setFormError("");
    setMessage("");
    setMode("form");
    window.scrollTo({ top: 0 });
  };

  const startEdit = async (student: StudentProfile) => {
    setMessage("");
    setFormError("");
    try {
      const priv = await getAthletePrivate(student.id);
      setEditing(student);
      setInitial(toFormValues(student, priv));
      setMode("form");
      window.scrollTo({ top: 0 });
    } catch (err) {
      console.warn("Não foi possível abrir o perfil para edição:", err);
      setMessage("Não foi possível abrir o perfil agora. Tente novamente.");
    }
  };

  const handleSubmit = async (values: AthleteFormValues, submitForReview: boolean) => {
    if (!user) return;
    setBusy(true);
    setFormError("");
    try {
      await saveAthlete({
        id: editing?.id,
        ownerUid: user.uid,
        values,
        submitForReview,
      });
      reload();
      setMode("list");
      setMessage(
        submitForReview
          ? "Enviado! O professor da unidade vai revisar e, se estiver tudo certo, o perfil aparece no site."
          : "Rascunho salvo. Ele só vai para o professor quando você enviar para aprovação."
      );
      window.scrollTo({ top: 0 });
    } catch (err) {
      console.warn("Falha ao salvar o atleta:", err);
      setFormError("Não foi possível salvar agora. Confira os campos e tente novamente.");
    } finally {
      setBusy(false);
    }
  };

  const handleHide = async (student: StudentProfile) => {
    if (!window.confirm(`Ocultar "${student.displayNameOrNickname}" do site?`)) return;
    try {
      await hideOwnAthlete(student.id);
      setMessage("Perfil ocultado do site.");
      reload();
    } catch (err) {
      console.warn("Falha ao ocultar:", err);
      setMessage("Não foi possível ocultar agora. Tente novamente.");
    }
  };

  const handleDelete = async (student: StudentProfile) => {
    if (
      !window.confirm(
        `Excluir definitivamente "${student.displayNameOrNickname}" e os dados privados? Isso não pode ser desfeito.`
      )
    ) {
      return;
    }
    try {
      await deleteAthlete(student.id);
      setMessage("Perfil excluído.");
      reload();
    } catch (err) {
      console.warn("Falha ao excluir:", err);
      setMessage("Não foi possível excluir agora. Tente novamente.");
    }
  };

  if (!ready) {
    return (
      <section className="container page" aria-label="Área do aluno e responsável">
        <p className="page__lead">Verificando sessão…</p>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="container page" aria-label="Área do aluno e responsável">
        <div className="page__head">
          <h1>Área do aluno e responsável</h1>
          <p className="page__lead">
            Entre com a sua conta Google para cadastrar a sua história (ou a do seu filho) e
            acompanhar a aprovação do professor.
          </p>
        </div>
        <button
          type="button"
          className="btn btn--primary"
          onClick={() => void signInWithGoogle()}
        >
          Entrar com Google
        </button>
      </section>
    );
  }

  if (mode === "form" && initial) {
    return (
      <section className="container page" aria-label="Cadastro de atleta">
        <div className="page__head">
          <h1>{editing ? "Editar perfil do atleta" : "Cadastrar atleta"}</h1>
          <p className="page__lead">
            Conte a história do atleta. Ela só aparece no site depois da aprovação do professor da
            unidade.
          </p>
        </div>
        <AthleteForm
          initial={initial}
          lockMinor={editing !== null}
          editingPublished={editing?.moderationStatus === "aprovado"}
          busy={busy}
          error={formError}
          onSubmit={(values, submit) => void handleSubmit(values, submit)}
          onCancel={() => setMode("list")}
        />
      </section>
    );
  }

  return (
    <section className="container page" aria-label="Área do aluno e responsável">
      <div className="page__head">
        <h1>Área do aluno e responsável</h1>
        <p className="page__lead">
          Cadastre a sua história ou a do seu filho. Cada envio passa pela aprovação do professor
          da unidade antes de aparecer no site. Você pode editar, ocultar ou excluir o perfil quando
          quiser.
        </p>
      </div>

      {message && (
        <p className="notice notice--ok" role="status" style={{ marginBottom: "1.5rem" }}>
          {message}
        </p>
      )}
      {error && (
        <p className="notice" role="alert" style={{ marginBottom: "1.5rem" }}>
          {error}
        </p>
      )}

      <p style={{ marginBottom: "2rem" }}>
        <button type="button" className="btn btn--primary" onClick={startCreate}>
          Cadastrar atleta
        </button>
      </p>

      {loading ? (
        <p className="page__lead">Carregando…</p>
      ) : items.length === 0 ? (
        <p className="notice">Você ainda não cadastrou nenhum atleta.</p>
      ) : (
        <ul className="status-list">
          {items.map((student) => (
            <li key={student.id} className="status-list__item status-list__item--block">
              <div className="status-list__head">
                <strong>{student.displayNameOrNickname}</strong>
                <span className="chip">{STATUS_LABELS[student.moderationStatus]}</span>
                {student.isMinor && <span className="chip">Menor de idade</span>}
              </div>
              <p className="athlete__meta">
                {student.unitName}, {student.classGroup}
                {student.belt ? `, ${beltShort(student.belt, student.stripes)}` : ""}, treina há{" "}
                {trainingLabel(student)}
              </p>
              {student.moderationStatus === "ajustar" && student.reviewNote && (
                <p className="notice">
                  <strong>Ajuste pedido pelo professor:</strong> {student.reviewNote}
                </p>
              )}
              {student.moderationStatus === "aguardando_aprovacao" && student.isMinor && (
                <p className="notice">
                  Entregue o Termo de Autorização assinado à academia para a aprovação.
                </p>
              )}
              <div className="form__actions">
                {student.moderationStatus === "aprovado" && (
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={() => onOpenProfile(student.id)}
                  >
                    Ver no site
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => void startEdit(student)}
                >
                  Editar
                </button>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  aria-expanded={photosOpenId === student.id}
                  onClick={() => setPhotosOpenId(photosOpenId === student.id ? null : student.id)}
                >
                  {photosOpenId === student.id ? "Fechar fotos" : "Fotos de campeonato"}
                </button>
                {student.moderationStatus === "aprovado" && (
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={() => void handleHide(student)}
                  >
                    Ocultar do site
                  </button>
                )}
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => void handleDelete(student)}
                >
                  Excluir
                </button>
              </div>
              {photosOpenId === student.id && user && (
                <AthletePhotoManager student={student} uid={user.uid} />
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
