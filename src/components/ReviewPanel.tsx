import React, { useEffect, useMemo, useState } from "react";
import { useAuth } from "../lib/authContext";
import {
  STATUS_LABELS,
  getAthletePrivate,
  reviewAthlete,
  reviewScope,
  useReviewList,
} from "../lib/athletes";
import type { AthletePrivate } from "../lib/athletes";
import type { StudentProfile } from "../types/aluno";
import { trainingLabel } from "../lib/training";
import { Avatar } from "./Avatar";
import { AthletePhotoReview } from "./AthletePhotoReview";
import {
  BELTS,
  beltOptionLabel,
  beltShort,
  clampStripes,
  maxStripes,
  stripesText,
} from "../lib/belts";
import { BeltBadge } from "./BeltBadge";

type StatusFilter = StudentProfile["moderationStatus"];

const FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "aguardando_aprovacao", label: "Aguardando aprovação" },
  { value: "ajustar", label: "Ajuste pedido" },
  { value: "aprovado", label: "Publicados" },
  { value: "oculto", label: "Ocultos" },
];

function formatDate(value: { toDate?: () => Date } | undefined): string {
  if (!value || typeof value.toDate !== "function") return "";
  return value.toDate().toLocaleDateString("pt-BR");
}

export const ReviewPanel: React.FC = () => {
  const { ready, user, profile, signInWithGoogle } = useAuth();
  const scope = reviewScope(profile);
  const { items, loading, error, reload } = useReviewList(profile);

  const [filter, setFilter] = useState<StatusFilter>("aguardando_aprovacao");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [privState, setPrivState] = useState<{ id: string; data: AthletePrivate | null } | null>(
    null
  );
  const [checkIdentity, setCheckIdentity] = useState(false);
  const [checkContent, setCheckContent] = useState(false);
  const [checkTerm, setCheckTerm] = useState(false);
  const [belt, setBelt] = useState("Branca");
  const [stripes, setStripes] = useState(0);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");

  const counts = useMemo(() => {
    const result: Record<StatusFilter, number> = {
      rascunho: 0,
      aguardando_aprovacao: 0,
      ajustar: 0,
      aprovado: 0,
      oculto: 0,
    };
    for (const item of items) result[item.moderationStatus] += 1;
    return result;
  }, [items]);

  const visible = items.filter((item) => item.moderationStatus === filter);
  const selected = items.find((item) => item.id === selectedId) ?? null;

  const selectedKey = selected?.id ?? null;

  useEffect(() => {
    if (!selectedKey) return;
    let cancelled = false;
    getAthletePrivate(selectedKey)
      .then((data) => {
        if (!cancelled) setPrivState({ id: selectedKey, data });
      })
      .catch((err) => {
        console.warn("Não foi possível ler os dados privados:", err);
        if (!cancelled) setPrivState({ id: selectedKey, data: null });
      });
    return () => {
      cancelled = true;
    };
  }, [selectedKey]);

  const privLoading = selectedKey !== null && privState?.id !== selectedKey;
  const priv = privState?.id === selectedKey ? privState.data : null;

  const open = (student: StudentProfile) => {
    setSelectedId(student.id);
    setCheckIdentity(false);
    setCheckContent(false);
    setCheckTerm(false);
    setBelt(student.belt ?? "Branca");
    setStripes(clampStripes(student.belt, student.stripes));
    setNote("");
    setFeedback("");
  };

  const close = () => setSelectedId(null);

  const approverName = profile?.displayName ?? profile?.email ?? "Equipe";

  const canApprove =
    selected !== null && checkIdentity && checkContent && (!selected.isMinor || checkTerm);

  const decide = async (
    decision: Parameters<typeof reviewAthlete>[1],
    successMessage: string
  ) => {
    if (!selected) return;
    setBusy(true);
    setFeedback("");
    try {
      await reviewAthlete(selected.id, decision);
      setFeedback(successMessage);
      setSelectedId(null);
      reload();
    } catch (err) {
      console.warn("Falha ao registrar a decisão:", err);
      const code =
        typeof err === "object" && err !== null && "code" in err ? String(err.code) : "";
      setFeedback(
        `Não foi possível registrar agora${code ? ` (erro: ${code})` : ""}. Verifique sua conexão e tente de novo.`
      );
    } finally {
      setBusy(false);
    }
  };

  if (!ready) {
    return (
      <section className="container page" aria-label="Painel de moderação">
        <p className="page__lead">Verificando sessão…</p>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="container page" aria-label="Painel de moderação">
        <div className="page__head">
          <h1>Painel de professores e ADM</h1>
          <p className="page__lead">Entre com a sua conta Google para acessar a fila de aprovação.</p>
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

  if (scope === null) {
    return (
      <section className="container page" aria-label="Painel de moderação">
        <div className="page__head">
          <h1>Painel de professores e ADM</h1>
        </div>
        <p className="notice">
          {profile?.role === "professor"
            ? "Seu cadastro de professor ainda não tem a unidade definida. Peça ao administrador para preencher o campo unit no seu documento (Firestore, coleção users)."
            : "Esta área é restrita a professores e administradores. Se você é professor, peça ao administrador para liberar o seu acesso."}
        </p>
      </section>
    );
  }

  return (
    <section className="container page" aria-label="Painel de moderação">
      <div className="page__head">
        <h1>Painel de professores e ADM</h1>
        <p className="page__lead">
          Conectado como <strong>{approverName}</strong>,{" "}
          {scope === "all" ? "administrador (todas as unidades)" : `professor da unidade ${scope}`}.
        </p>
      </div>

      {feedback && (
        <p className="notice notice--ok" role="status" style={{ marginBottom: "1.5rem" }}>
          {feedback}
        </p>
      )}
      {error && (
        <p className="notice" role="alert" style={{ marginBottom: "1.5rem" }}>
          {error}
        </p>
      )}

      <div className="segmented" role="group" aria-label="Filtrar por situação">
        {FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            className={`segmented__item${filter === item.value ? " is-active" : ""}`}
            aria-pressed={filter === item.value}
            onClick={() => {
              setFilter(item.value);
              setSelectedId(null);
            }}
          >
            {item.label} ({counts[item.value]})
          </button>
        ))}
      </div>

      {loading ? (
        <p className="page__lead">Carregando…</p>
      ) : visible.length === 0 ? (
        <p className="notice">Nada nesta situação no momento.</p>
      ) : (
        <ul className="status-list">
          {visible.map((student) => (
            <li key={student.id} className="status-list__item status-list__item--block">
              <div className="status-list__head">
                <strong>{student.displayNameOrNickname}</strong>
                <span className="chip">{STATUS_LABELS[student.moderationStatus]}</span>
                {student.isMinor && <span className="chip">Menor de idade</span>}
                {student.photosPending && <span className="chip">Fotos aguardando</span>}
              </div>
              <p className="athlete__meta">
                {student.unitName}, {student.classGroup}
              </p>
              <div className="form__actions">
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => (selectedId === student.id ? close() : open(student))}
                >
                  {selectedId === student.id ? "Fechar" : "Revisar e aprovar"}
                </button>
              </div>

              {selected && selected.id === student.id && (
                <div className="review">
                  {student.isMinor && student.classGroup === "Adulto" && (
                    <p className="notice">
                      Atenção: este perfil está marcado como menor de idade, mas a turma é Adulto.
                      Confira com quem cadastrou antes de aprovar.
                    </p>
                  )}
                  {!student.useAvatarInsteadOfPhoto && student.avatarOrPhotoUrl && (
                    <div className="notice review__photo">
                      <Avatar student={student} size="lg" />
                      <div>
                        <strong>Foto de perfil enviada</strong>
                        <p>
                          Confira se a foto é adequada (só o atleta, sem outras pessoas, sem
                          dados pessoais). Se não for, remova: o perfil volta a usar as iniciais.
                        </p>
                        <button
                          type="button"
                          className="btn btn--ghost btn--sm"
                          disabled={busy}
                          onClick={() =>
                            void decide({ kind: "removerFoto" }, "Foto removida. O perfil voltou às iniciais.")
                          }
                        >
                          Remover foto
                        </button>
                      </div>
                    </div>
                  )}
                  <AthletePhotoReview studentId={student.id} onChanged={reload} />
                  <dl className="story">
                    <div>
                      <dt>Faixa informada e tempo de treino</dt>
                      <dd>
                        {student.belt ? beltShort(student.belt, student.stripes) : "Faixa não informada"},
                        treina há {trainingLabel(student)}
                      </dd>
                    </div>
                    <div>
                      <dt>Objetivo ao começar</dt>
                      <dd>{student.initialGoal}</dd>
                    </div>
                    <div>
                      <dt>Motivação para começar</dt>
                      <dd>{student.motivationToStart}</dd>
                    </div>
                    {student.storyBeforeAcademy && (
                      <div>
                        <dt>Como era antes</dt>
                        <dd>{student.storyBeforeAcademy}</dd>
                      </div>
                    )}
                    {student.mainChallenges && (
                      <div>
                        <dt>Principais desafios</dt>
                        <dd>{student.mainChallenges}</dd>
                      </div>
                    )}
                    <div>
                      <dt>Próximos objetivos</dt>
                      <dd>{student.nextGoals}</dd>
                    </div>
                    {student.milestones.length > 0 && (
                      <div>
                        <dt>Conquistas</dt>
                        <dd>
                          <ul className="achievements">
                            {student.milestones.map((milestone) => (
                              <li key={milestone.id}>
                                {milestone.period ? `${milestone.period}: ` : ""}
                                {milestone.title}
                                {milestone.description ? `, ${milestone.description}` : ""}
                              </li>
                            ))}
                          </ul>
                        </dd>
                      </div>
                    )}
                    {(student.competitions?.length ?? 0) > 0 && (
                      <div>
                        <dt>Competições</dt>
                        <dd>
                          <ul className="achievements">
                            {(student.competitions ?? []).map((competition) => (
                              <li key={competition.id}>
                                {competition.year ? `${competition.year}: ` : ""}
                                {competition.name}
                                {competition.category ? ` (${competition.category})` : ""}, resultado:{" "}
                                {competition.placement}
                              </li>
                            ))}
                          </ul>
                        </dd>
                      </div>
                    )}
                    {(student.courses?.length ?? 0) > 0 && (
                      <div>
                        <dt>Cursos e seminários</dt>
                        <dd>
                          <ul className="achievements">
                            {(student.courses ?? []).map((course) => (
                              <li key={course.id}>
                                {course.year ? `${course.year}: ` : ""}
                                {course.title}
                              </li>
                            ))}
                          </ul>
                        </dd>
                      </div>
                    )}
                    {student.playStyle && (
                      <div>
                        <dt>Estilo de jogo</dt>
                        <dd>{student.playStyle}</dd>
                      </div>
                    )}
                    {student.studentTestimonial && (
                      <div>
                        <dt>Depoimento</dt>
                        <dd>{student.studentTestimonial}</dd>
                      </div>
                    )}
                  </dl>

                  <div className="notice">
                    <strong>Contato privado</strong>
                    {privLoading ? (
                      <p>Carregando…</p>
                    ) : priv ? (
                      <>
                        {priv.guardianName && <p>Responsável: {priv.guardianName}</p>}
                        <p>Contato: {priv.contact}</p>
                        <p>
                          Consentimento{" "}
                          {priv.consentVersion
                            ? `(texto ${priv.consentVersion}) aceito em ${formatDate(priv.consentAcceptedAt)}`
                            : "não registrado"}
                        </p>
                      </>
                    ) : (
                      <p>Não foi possível ler os dados privados.</p>
                    )}
                  </div>

                  {student.moderationStatus === "aprovado" ? (
                    <div className="form__actions">
                      <button
                        type="button"
                        className="btn btn--ghost"
                        disabled={busy}
                        onClick={() => void decide({ kind: "ocultar" }, "Perfil ocultado do site.")}
                      >
                        Ocultar do site
                      </button>
                    </div>
                  ) : (
                    <>
                      <fieldset className="fieldset">
                        <legend>Antes de aprovar</legend>
                        <label className="check">
                          <input
                            type="checkbox"
                            checked={checkIdentity}
                            onChange={(e) => setCheckIdentity(e.target.checked)}
                          />
                          <span>Conferi o contato e a identidade de quem enviou</span>
                        </label>
                        <label className="check">
                          <input
                            type="checkbox"
                            checked={checkContent}
                            onChange={(e) => setCheckContent(e.target.checked)}
                          />
                          <span>
                            O texto não tem dados de saúde, medidas, escola, endereço, telefone nem
                            informações de terceiros
                          </span>
                        </label>
                        {student.isMinor && (
                          <label className="check">
                            <input
                              type="checkbox"
                              checked={checkTerm}
                              onChange={(e) => setCheckTerm(e.target.checked)}
                            />
                            <span>Conferi o Termo de Autorização assinado pelo responsável</span>
                          </label>
                        )}
                        <div className="form__row">
                          <label className="field">
                            Faixa confirmada
                            <select
                              className="input"
                              value={belt}
                              onChange={(e) => {
                                setBelt(e.target.value);
                                setStripes((previous) => clampStripes(e.target.value, previous));
                              }}
                            >
                              {BELTS.map((item) => (
                                <option key={item} value={item}>
                                  {beltOptionLabel(item)}
                                </option>
                              ))}
                            </select>
                          </label>
                          <label className="field">
                            Graus confirmados
                            <select
                              className="input"
                              value={stripes}
                              onChange={(e) => setStripes(Number(e.target.value))}
                            >
                              {Array.from({ length: maxStripes(belt) + 1 }, (_, count) => (
                                <option key={count} value={count}>
                                  {count === 0 ? "Sem graus" : stripesText(count)}
                                </option>
                              ))}
                            </select>
                          </label>
                        </div>
                        <div className="belt-preview">
                          <BeltBadge belt={belt} stripes={stripes} size="lg" />
                        </div>
                        {!canApprove && (
                          <p className="athlete__meta">
                            Para liberar o botão, marque{" "}
                            {student.isMinor ? "as três conferências" : "as duas conferências"}{" "}
                            acima.
                            {student.isMinor
                              ? " Em perfil de menor, só marque a do Termo se o Termo assinado estiver mesmo em mãos."
                              : ""}
                          </p>
                        )}
                        <div className="form__actions">
                          <button
                            type="button"
                            className="btn btn--primary"
                            disabled={busy || !canApprove}
                            onClick={() =>
                              void decide(
                                {
                                  kind: "aprovar",
                                  approverName,
                                  belt,
                                  stripes,
                                  termVerified: student.isMinor ? checkTerm : false,
                                },
                                "Perfil aprovado e publicado no site."
                              )
                            }
                          >
                            Aprovar e publicar
                          </button>
                        </div>
                      </fieldset>

                      <fieldset className="fieldset">
                        <legend>Pedir ajuste</legend>
                        <label className="field">
                          O que precisa mudar (quem cadastrou vai ler isto)
                          <textarea
                            className="input textarea"
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            maxLength={400}
                          />
                        </label>
                        <div className="form__actions">
                          <button
                            type="button"
                            className="btn btn--ghost"
                            disabled={busy || note.trim().length < 5}
                            onClick={() =>
                              void decide({ kind: "ajustar", note }, "Pedido de ajuste enviado.")
                            }
                          >
                            Pedir ajuste
                          </button>
                        </div>
                      </fieldset>
                    </>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
