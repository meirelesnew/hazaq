import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import "./styles/theme.css";
import logoUrl from "./assets/logo.png";
import { DESTAQUES_EVENTOS } from "./data/eventos";
import type { UserRole } from "./types/aluno";
import { useAuth } from "./lib/authContext";
import { useStudents } from "./lib/students";
import { isFirebaseConfigured } from "./lib/firebase";
import { Header } from "./components/Header";
import { HeroCarousel } from "./components/HeroCarousel";
import { StudentCard } from "./components/StudentCard";
import { StudentProfileView } from "./components/StudentProfileView";
import { ConsentCheckbox } from "./components/ConsentCheckbox";
import { ModerationQueue } from "./components/ModerationQueue";

const PAGE_TITLES: Record<string, string> = {
  home: "HAZÁQ C.E/JP - Academia de Jiu-Jitsu",
  vitrine: "Atletas | HAZÁQ C.E/JP",
  "perfil-aluno": "História do atleta | HAZÁQ C.E/JP",
  unidades: "Unidades e equipe | HAZÁQ C.E/JP",
  contato: "Aula experimental e contato | HAZÁQ C.E/JP",
  privacidade: "Privacidade (LGPD) | HAZÁQ C.E/JP",
  "aluno-responsavel": "Área do aluno e responsável | HAZÁQ C.E/JP",
  moderacao: "Painel de moderação | HAZÁQ C.E/JP",
};

const ROLE_LABELS: Record<UserRole, string> = {
  visitor: "Visitante",
  student: "Aluno",
  guardian: "Responsável legal",
  professor: "Professor da turma",
  admin: "Administrador (ADM)",
};

export function App() {
  const [currentPage, setCurrentPage] = useState<string>("home");
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);

  const { ready: authReady, user, profile, signInWithGoogle } = useAuth();
  const {
    students,
    source,
    loading: studentsLoading,
    notice: studentsNotice,
    patchStudent,
    removeStudent,
    createTrialRequest,
    createPrivacyRequest,
    publishDemoStudents,
  } = useStudents(profile);

  const activeRole: UserRole = profile?.role ?? "visitor";
  const isModerator = activeRole === "professor" || activeRole === "admin";

  // Professores podem declarar o próprio código (ex.: "prof-cesar") para a fila.
  const [professorCodeOverride, setProfessorCodeOverride] = useState<string>("");
  const currentUserId = professorCodeOverride || profile?.professorCode || profile?.uid || "";

  const [publishState, setPublishState] = useState<"idle" | "busy" | "done" | "error">("idle");

  const [unitFilter, setUnitFilter] = useState<string>("todas");
  const [classFilter, setClassFilter] = useState<string>("todas");
  const [achievementFilter, setAchievementFilter] = useState<string>("todas");

  const [trialName, setTrialName] = useState("");
  const [trialContact, setTrialContact] = useState("");
  const [trialUnit, setTrialUnit] = useState("Campos Elíseos");
  const [trialClassType, setTrialClassType] = useState("Adulto");
  const [trialIsMinor, setTrialIsMinor] = useState(false);
  const [trialGuardianName, setTrialGuardianName] = useState("");
  const [trialConsent, setTrialConsent] = useState(false);
  const [trialSubmitted, setTrialSubmitted] = useState(false);
  const [trialError, setTrialError] = useState("");

  const [privacyTargetId, setPrivacyTargetId] = useState<string>("aluno-1");
  const [privacyAction, setPrivacyAction] = useState<"ocultar" | "excluir">("ocultar");
  const [privacyFeedback, setPrivacyFeedback] = useState<string>("");
  const [privacyContact, setPrivacyContact] = useState<string>("");

  useEffect(() => {
    document.title = PAGE_TITLES[currentPage] ?? PAGE_TITLES.home;
  }, [currentPage]);

  const approvedStudents = useMemo(
    () =>
      students.filter((s) => s.moderationStatus === "aprovado" && s.lgpdConsentAccepted),
    [students]
  );

  const filteredStudents = useMemo(() => {
    return approvedStudents.filter((student) => {
      if (unitFilter !== "todas" && student.unitName !== unitFilter) return false;
      if (classFilter !== "todas" && student.classGroup !== classFilter) return false;
      if (achievementFilter !== "todas") {
        const matchesMilestone = student.milestones.some(
          (m) => m.authorized && m.type === achievementFilter
        );
        if (!matchesMilestone) return false;
      }
      return true;
    });
  }, [approvedStudents, unitFilter, classFilter, achievementFilter]);

  const selectedStudent = useMemo(
    () => students.find((s) => s.id === selectedStudentId) ?? null,
    [students, selectedStudentId]
  );

  const navigate = (page: string) => {
    setCurrentPage(page);
    setTrialSubmitted(false);
    setPrivacyFeedback("");
    window.scrollTo({ top: 0 });
  };

  const handleSelectStudent = (id: string) => {
    setSelectedStudentId(id);
    setCurrentPage("perfil-aluno");
    window.scrollTo({ top: 0 });
  };

  const handleApproveStudent = (studentId: string, approverLabel: string) => {
    patchStudent(studentId, {
      moderationStatus: "aprovado",
      approvedBy: approverLabel,
    });
  };

  const handleRequestAdjustment = (studentId: string) => {
    patchStudent(studentId, { moderationStatus: "ajustar" });
  };

  // Perfil escolhido no formulário de privacidade (o id guardado pode não existir mais na lista).
  const effectivePrivacyTargetId = students.some((s) => s.id === privacyTargetId)
    ? privacyTargetId
    : (students[0]?.id ?? "");

  const handlePrivacyRequest = async (e: FormEvent) => {
    e.preventDefault();
    if (!effectivePrivacyTargetId) return;

    if (isFirebaseConfigured) {
      // Com o banco real, o visitante apenas REGISTRA o pedido. Quem oculta ou exclui o perfil
      // é a equipe (professor/ADM), depois de confirmar a identidade pelo contato informado.
      try {
        await createPrivacyRequest({
          studentId: effectivePrivacyTargetId,
          action: privacyAction,
          contact: privacyContact.trim(),
        });
        setPrivacyContact("");
        setPrivacyFeedback(
          "Solicitação registrada. A equipe vai confirmar sua identidade pelo contato informado antes de ocultar ou excluir o perfil."
        );
      } catch (error) {
        console.warn("Não foi possível registrar a solicitação LGPD:", error);
        setPrivacyFeedback("Não foi possível registrar agora. Tente novamente em instantes.");
      }
      return;
    }

    // Modo demonstração (sem Firebase): simula o efeito localmente.
    if (privacyAction === "excluir") {
      removeStudent(effectivePrivacyTargetId);
      setPrivacyFeedback("Demonstração: registro removido apenas neste navegador.");
    } else {
      patchStudent(effectivePrivacyTargetId, { moderationStatus: "oculto" });
      setPrivacyFeedback("Demonstração: perfil ocultado apenas neste navegador.");
    }
  };

  const handleTrialSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!trialConsent) return;
    if (trialIsMinor && !trialGuardianName.trim()) return;

    setTrialError("");
    if (isFirebaseConfigured) {
      try {
        await createTrialRequest({
          name: trialName,
          unit: trialUnit,
          classType: trialClassType,
          isMinor: trialIsMinor,
          guardianName: trialGuardianName.trim() || undefined,
          contact: trialContact.trim(),
          lgpdConsentAccepted: true,
        });
      } catch (error) {
        console.warn("Falha ao enviar a solicitação:", error);
        setTrialError("Não foi possível enviar agora. Tente novamente em instantes.");
        return;
      }
    }
    setTrialSubmitted(true);
  };

  const handlePublishDemo = async () => {
    setPublishState("busy");
    try {
      await publishDemoStudents();
      setPublishState("done");
    } catch (error) {
      console.warn("Falha ao publicar dados de exemplo:", error);
      setPublishState("error");
    }
  };

  return (
    <div className="app">
      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>

      <Header currentPage={currentPage} onNavigate={navigate} />

      <main id="conteudo">
        {studentsLoading && (
          <p className="container notice" role="status">
            Carregando dados do Firebase…
          </p>
        )}

        {currentPage === "home" && (
          <>
            <section className="container hero" aria-label="Apresentação da academia">
              <div className="hero__text">
                <h1 className="hero__title">
                  Atitude, vontade e disciplina dentro e fora do tatame
                </h1>
                <p className="hero__lead">
                  Formação técnica, caráter, respeito e evolução nas unidades de Campos Elíseos
                  e Jardim Primavera, com turmas infantis, juvenis e adultas.
                </p>
                <div className="hero__actions">
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={() => navigate("contato")}
                  >
                    Agendar aula experimental
                  </button>
                  <button
                    type="button"
                    className="btn btn--ghost"
                    onClick={() => navigate("vitrine")}
                  >
                    Conhecer os atletas
                  </button>
                </div>
              </div>
              <img
                className="hero__logo"
                src={logoUrl}
                alt="Logo da equipe Hazáq Jiu-Jitsu, professores César e Ezequiel"
              />
            </section>

            <div className="container">
              <HeroCarousel
                eventos={DESTAQUES_EVENTOS}
                atletas={approvedStudents}
                onNavigate={navigate}
                onSelectStudent={handleSelectStudent}
              />
            </div>

            <div className="band">
              <section className="container" aria-label="Atletas da equipe">
                <div className="section__head">
                  <div>
                    <h2>Atletas da equipe</h2>
                    <p className="section__intro">
                      Cada história é enviada pelo próprio atleta e só vai ao ar depois da
                      aprovação do professor.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => navigate("vitrine")}
                  >
                    Ver todos os atletas
                  </button>
                </div>

                {approvedStudents.length === 0 ? (
                  <p className="notice">Ainda não há perfis aprovados para exibir.</p>
                ) : (
                  <div className="athletes">
                    {approvedStudents.slice(0, 3).map((student) => (
                      <StudentCard
                        key={student.id}
                        student={student}
                        onSelectStudent={handleSelectStudent}
                      />
                    ))}
                  </div>
                )}
              </section>
            </div>

            <section className="container section" aria-label="Onde treinamos">
              <h2>Onde treinamos</h2>
              <div className="units">
                <div className="unit">
                  <h3 className="unit__name">Campos Elíseos</h3>
                  <p>
                    Treinos estruturados com foco em segurança, técnica e evolução contínua.
                  </p>
                </div>
                <div className="unit">
                  <h3 className="unit__name">Jardim Primavera</h3>
                  <p>
                    Treinos estruturados com foco em segurança, técnica e evolução contínua.
                  </p>
                </div>
              </div>
              <p className="section__intro">
                Equipe técnica: Prof. Antônio César, Prof. César e Prof. Ezequiel.
              </p>
            </section>

            <div className="container">
              <section className="cta on-dark" aria-label="Chamada para aula experimental">
                <h2 className="cta__title">Venha conhecer o tatame da Hazaq</h2>
                <button
                  type="button"
                  className="btn btn--yellow"
                  onClick={() => navigate("contato")}
                >
                  Agendar aula experimental
                </button>
              </section>
            </div>
          </>
        )}

        {currentPage === "vitrine" && (
          <section className="container page" aria-label="Atletas">
            <div className="page__head">
              <h1>Histórias e conquistas dos atletas</h1>
              <p className="page__lead">
                Perfis exibidos apenas mediante consentimento LGPD (e autorização do
                responsável legal quando o aluno é menor de idade).
              </p>
            </div>

            {studentsNotice && <p className="notice">{studentsNotice}</p>}

            <div className="filters">
              <label className="field">
                Unidade
                <select
                  className="input"
                  value={unitFilter}
                  onChange={(e) => setUnitFilter(e.target.value)}
                >
                  <option value="todas">Todas</option>
                  <option value="Campos Elíseos">Campos Elíseos</option>
                  <option value="Jardim Primavera">Jardim Primavera</option>
                </select>
              </label>

              <label className="field">
                Turma
                <select
                  className="input"
                  value={classFilter}
                  onChange={(e) => setClassFilter(e.target.value)}
                >
                  <option value="todas">Todas</option>
                  <option value="Infantojuvenil">Infantojuvenil</option>
                  <option value="Adulto">Adulto</option>
                </select>
              </label>

              <label className="field">
                Tipo de conquista
                <select
                  className="input"
                  value={achievementFilter}
                  onChange={(e) => setAchievementFilter(e.target.value)}
                >
                  <option value="todas">Todas</option>
                  <option value="graduacao">Graduação</option>
                  <option value="campeonato">Campeonato</option>
                  <option value="marco">Marco de evolução</option>
                </select>
              </label>
            </div>

            {filteredStudents.length === 0 ? (
              <p className="notice">
                Nenhum perfil aprovado corresponde aos filtros. Escolha &quot;Todas&quot; para
                ver a lista completa.
              </p>
            ) : (
              <div className="athletes">
                {filteredStudents.map((student) => (
                  <StudentCard
                    key={student.id}
                    student={student}
                    onSelectStudent={handleSelectStudent}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {currentPage === "perfil-aluno" && selectedStudent && (
          <StudentProfileView
            student={selectedStudent}
            onBackToShowcase={() => navigate("vitrine")}
            onGoToTrial={() => navigate("contato")}
          />
        )}

        {currentPage === "unidades" && (
          <section className="container page" aria-label="Unidades e equipe">
            <div className="page__head">
              <h1>Unidades e equipe técnica</h1>
              <p className="page__lead">
                Treinos estruturados com foco em segurança, técnica e evolução contínua.
              </p>
            </div>

            <div className="units">
              <div className="unit">
                <h2 className="unit__name">Unidade Campos Elíseos</h2>
              </div>
              <div className="unit">
                <h2 className="unit__name">Unidade Jardim Primavera</h2>
              </div>
            </div>

            <h2 className="page__subtitle">Equipe</h2>
            <ul className="team">
              <li>Prof. Antônio César</li>
              <li>Prof. César</li>
              <li>Prof. Ezequiel</li>
            </ul>

            <p className="page__lead">
              Redes oficiais:{" "}
              <a href="https://www.instagram.com/hazaqc.e/" target="_blank" rel="noopener noreferrer">
                @hazaqc.e
              </a>{" "}
              e @hazaq_jiujitsu.
            </p>

            <p style={{ marginTop: "2rem" }}>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => navigate("contato")}
              >
                Agendar aula experimental
              </button>
            </p>
          </section>
        )}

        {currentPage === "contato" && (
          <section className="container page" aria-label="Agendar aula experimental e contato">
            <div className="page__head">
              <h1>Agendar aula experimental</h1>
              <p className="page__lead">
                Escolha a unidade e a turma de interesse. Se for para menor de idade, informe o
                nome do responsável legal.
              </p>
            </div>

            {!isFirebaseConfigured && (
              <p className="notice" style={{ marginBottom: "2rem" }}>
                Versão de demonstração: este formulário ainda não envia a solicitação para a
                equipe.
              </p>
            )}

            {trialSubmitted ? (
              <div className="notice notice--ok" role="status">
                <p>
                  {isFirebaseConfigured ? (
                    <>
                      Solicitação registrada para <strong>{trialName || "o aluno"}</strong> na
                      unidade <strong>{trialUnit}</strong> ({trialClassType}). A equipe entrará
                      em contato.
                    </>
                  ) : (
                    <>
                      Solicitação simulada para <strong>{trialName || "o aluno"}</strong> na
                      unidade <strong>{trialUnit}</strong> ({trialClassType}). Nada foi enviado
                      à equipe.
                    </>
                  )}
                </p>
                <p style={{ marginTop: "1rem" }}>
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={() => {
                      setTrialSubmitted(false);
                      setTrialName("");
                      setTrialContact("");
                      setTrialGuardianName("");
                      setTrialConsent(false);
                    }}
                  >
                    Nova solicitação
                  </button>
                </p>
              </div>
            ) : (
              <form className="form" onSubmit={handleTrialSubmit}>
                <label className="field">
                  Nome do aluno ou apelido
                  <input
                    className="input"
                    type="text"
                    value={trialName}
                    onChange={(e) => setTrialName(e.target.value)}
                    required
                    minLength={2}
                    maxLength={80}
                  />
                </label>

                <label className="field">
                  WhatsApp ou telefone para contato
                  <input
                    className="input"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={trialContact}
                    onChange={(e) => setTrialContact(e.target.value)}
                    required
                    minLength={8}
                    maxLength={40}
                  />
                </label>

                <label className="field">
                  Unidade
                  <select
                    className="input"
                    value={trialUnit}
                    onChange={(e) => setTrialUnit(e.target.value)}
                  >
                    <option value="Campos Elíseos">Campos Elíseos</option>
                    <option value="Jardim Primavera">Jardim Primavera</option>
                  </select>
                </label>

                <label className="field">
                  Faixa etária e turma
                  <select
                    className="input"
                    value={trialClassType}
                    onChange={(e) => setTrialClassType(e.target.value)}
                  >
                    <option value="Infantil">Infantil</option>
                    <option value="Juvenil">Juvenil</option>
                    <option value="Adulto">Adulto</option>
                  </select>
                </label>

                <label className="check">
                  <input
                    type="checkbox"
                    checked={trialIsMinor}
                    onChange={(e) => setTrialIsMinor(e.target.checked)}
                  />
                  <span>O aluno é menor de idade (exige identificação do responsável legal)</span>
                </label>

                {trialIsMinor && (
                  <label className="field">
                    Nome completo do responsável legal
                    <input
                      className="input"
                      type="text"
                      value={trialGuardianName}
                      onChange={(e) => setTrialGuardianName(e.target.value)}
                      required
                    />
                  </label>
                )}

                <ConsentCheckbox
                  checked={trialConsent}
                  onChange={setTrialConsent}
                  isMinorGuardianFlow={trialIsMinor}
                />

                {trialError && (
                  <p className="notice" role="alert">
                    {trialError}
                  </p>
                )}

                <div>
                  <button type="submit" className="btn btn--primary" disabled={!trialConsent}>
                    Enviar solicitação de aula experimental
                  </button>
                </div>
              </form>
            )}
          </section>
        )}

        {currentPage === "privacidade" && (
          <section className="container page" aria-label="Política de privacidade e direitos LGPD">
            <div className="page__head">
              <h1>Privacidade e proteção de dados (LGPD)</h1>
              <p className="page__lead">
                Dados sensíveis (condições de saúde, lesões, peso e medidas, idade exata,
                documentos e contatos privados) não são exibidos publicamente por padrão.
                Menores de idade exigem autorização e gestão do responsável legal.
              </p>
            </div>

            <form className="form" onSubmit={handlePrivacyRequest}>
              <h2 className="page__subtitle">Solicitar ocultação ou exclusão de registro</h2>

              <label className="field">
                Perfil
                <select
                  className="input"
                  value={effectivePrivacyTargetId}
                  onChange={(e) => setPrivacyTargetId(e.target.value)}
                >
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.displayNameOrNickname} ({s.unitName})
                    </option>
                  ))}
                </select>
              </label>

              <label className="field">
                Ação
                <select
                  className="input"
                  value={privacyAction}
                  onChange={(e) => setPrivacyAction(e.target.value as "ocultar" | "excluir")}
                >
                  <option value="ocultar">Ocultar da exibição pública</option>
                  <option value="excluir">Excluir registro</option>
                </select>
              </label>

              <label className="field">
                Seu WhatsApp ou e-mail (para a equipe confirmar sua identidade)
                <input
                  className="input"
                  type="text"
                  value={privacyContact}
                  onChange={(e) => setPrivacyContact(e.target.value)}
                  required
                  minLength={8}
                  maxLength={100}
                />
              </label>

              <div>
                <button type="submit" className="btn btn--primary">
                  Enviar solicitação
                </button>
              </div>
            </form>

            {privacyFeedback && (
              <p className="notice notice--ok" role="status" style={{ marginTop: "1.5rem" }}>
                {privacyFeedback}
              </p>
            )}
          </section>
        )}

        {currentPage === "aluno-responsavel" && (
          <section className="container page" aria-label="Área do aluno e responsável legal">
            <div className="page__head">
              <h1>Área do aluno e responsável legal</h1>
              <p className="page__lead">
                Perfis de menores exigem aprovação do responsável legal antes de entrarem na
                fila de publicação. O titular ou responsável pode escolher exibir apelido ou
                avatar em vez de foto e solicitar alteração, ocultação ou exclusão.
              </p>
            </div>

            <ul className="status-list">
              {students.map((student) => (
                <li key={student.id} className="status-list__item">
                  <strong>{student.displayNameOrNickname}</strong>
                  <span className="chip">Status: {student.moderationStatus}</span>
                  <span className="chip">
                    Menor de idade: {student.isMinor ? "sim" : "não"}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {currentPage === "moderacao" && (
          <section className="container page" aria-label="Fila de moderação">
            <div className="page__head">
              <h1>Painel de moderação, professor e ADM</h1>
              {!authReady ? (
                <p className="page__lead">Verificando sessão…</p>
              ) : user ? (
                <p className="page__lead">
                  Conectado como <strong>{profile?.displayName ?? profile?.email}</strong> —
                  perfil: <span className="chip">{ROLE_LABELS[activeRole]}</span>
                </p>
              ) : (
                <p className="notice">
                  Acesso restrito: entre com sua conta Google para ver a fila de moderação.
                </p>
              )}
            </div>

            {studentsNotice && <p className="notice">{studentsNotice}</p>}

            {authReady && !user && (
              <p>
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={() => void signInWithGoogle()}
                >
                  Entrar com Google
                </button>
              </p>
            )}

            {user && !isModerator && (
              <p className="notice">
                Seu perfil está como <strong>{ROLE_LABELS[activeRole]}</strong>. Para liberar
                professor/ADM, um administrador altera o campo <code>role</code> do seu
                documento em Firestore → coleção <code>users</code>.
              </p>
            )}

            {user && isModerator && (
              <div className="filters">
                {activeRole === "professor" && (
                  <label className="field">
                    Código do professor (para conferir a própria turma)
                    <select
                      className="input"
                      value={professorCodeOverride || profile?.professorCode || ""}
                      onChange={(e) => setProfessorCodeOverride(e.target.value)}
                    >
                      <option value="">(meu uid) {profile?.uid}</option>
                      <option value="prof-cesar">prof-cesar (Campos Elíseos)</option>
                      <option value="prof-antonio">prof-antonio (Jardim Primavera)</option>
                    </select>
                  </label>
                )}

                {source === "mock" && import.meta.env.DEV && (
                  <label className="field">
                    Base de dados
                    <span className="input" style={{ display: "block" }}>
                      Dados locais de demonstração (Firestore vazio ou indisponível)
                    </span>
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      style={{ marginTop: "0.75rem" }}
                      disabled={publishState === "busy" || !isFirebaseConfigured}
                      onClick={() => void handlePublishDemo()}
                    >
                      {publishState === "busy"
                        ? "Publicando…"
                        : "Publicar dados de exemplo no Firestore"}
                    </button>
                    {publishState === "done" && (
                      <small> Publicados. A página passa a ler do Firestore.</small>
                    )}
                    {publishState === "error" && (
                      <small> Falha ao publicar. Verifique as regras do Firestore.</small>
                    )}
                  </label>
                )}
              </div>
            )}

            <ModerationQueue
              role={activeRole}
              currentUserId={currentUserId}
              students={students}
              onApprove={handleApproveStudent}
              onRequestAdjustment={handleRequestAdjustment}
            />
          </section>
        )}
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="site-footer__grid">
            <div>
              <div className="site-footer__brand">
                <img className="site-footer__logo" src={logoUrl} alt="" width="56" height="56" />
                <p className="site-footer__title">HAZÁQ C.E/JP</p>
              </div>
              <p>Academia de Jiu-Jitsu em Campos Elíseos e Jardim Primavera.</p>
              <p className="site-footer__motto">ATITUDE | VONTADE | DISCIPLINA</p>
            </div>
            <div>
              <p className="site-footer__title">Redes</p>
              <ul className="site-footer__list">
                <li>
                  <a
                    href="https://www.instagram.com/hazaqc.e/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Instagram @hazaqc.e
                  </a>
                </li>
                <li>Instagram @hazaq_jiujitsu</li>
              </ul>
            </div>
            <div>
              <p className="site-footer__title">Para atletas e professores</p>
              <ul className="site-footer__list">
                <li>
                  <button
                    type="button"
                    className="footer-link"
                    onClick={() => navigate("privacidade")}
                  >
                    Privacidade (LGPD)
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="footer-link"
                    onClick={() => navigate("aluno-responsavel")}
                  >
                    Área do aluno e responsável
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="footer-link"
                    onClick={() => navigate("moderacao")}
                  >
                    Painel de professores e ADM
                  </button>
                </li>
              </ul>
            </div>
          </div>
          <p className="site-footer__legal">
            Versão de demonstração: os perfis de atletas exibidos são exemplos fictícios.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
