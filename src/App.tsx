import { useMemo, useState } from "react";
import "./styles/theme.css";
import { INITIAL_STUDENTS } from "./data/mockAlunos";
import type { StudentProfile, UserRole } from "./types/aluno";
import { Header } from "./components/Header";
import { StudentCard } from "./components/StudentCard";
import { StudentProfileView } from "./components/StudentProfileView";
import { ConsentCheckbox } from "./components/ConsentCheckbox";
import { ModerationQueue } from "./components/ModerationQueue";

export function App() {
  const [currentPage, setCurrentPage] = useState<string>("home");
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [students, setStudents] = useState<StudentProfile[]>(INITIAL_STUDENTS);
  const [activeRole, setActiveRole] = useState<UserRole>("visitor");
  const [currentUserId, setCurrentUserId] = useState<string>("prof-cesar");

  const [unitFilter, setUnitFilter] = useState<string>("todas");
  const [classFilter, setClassFilter] = useState<string>("todas");
  const [achievementFilter, setAchievementFilter] = useState<string>("todas");

  const [trialName, setTrialName] = useState("");
  const [trialUnit, setTrialUnit] = useState("Campos Elíseos");
  const [trialClassType, setTrialClassType] = useState("Adulto");
  const [trialIsMinor, setTrialIsMinor] = useState(false);
  const [trialGuardianName, setTrialGuardianName] = useState("");
  const [trialConsent, setTrialConsent] = useState(false);
  const [trialSubmitted, setTrialSubmitted] = useState(false);

  const [privacyTargetId, setPrivacyTargetId] = useState<string>("aluno-1");
  const [privacyAction, setPrivacyAction] = useState<"ocultar" | "excluir">("ocultar");
  const [privacyFeedback, setPrivacyFeedback] = useState<string>("");

  const approvedStudents = useMemo(
    () =>
      students.filter(
        (s) => s.moderationStatus === "aprovado" && s.lgpdConsentAccepted
      ),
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

  const handleSelectStudent = (id: string) => {
    setSelectedStudentId(id);
    setCurrentPage("perfil-aluno");
  };

  const handleApproveStudent = (studentId: string, approverLabel: string) => {
    setStudents((prev) =>
      prev.map((item) =>
        item.id === studentId
          ? {
              ...item,
              moderationStatus: "aprovado",
              approvedBy: approverLabel,
            }
          : item
      )
    );
  };

  const handleRequestAdjustment = (studentId: string) => {
    setStudents((prev) =>
      prev.map((item) =>
        item.id === studentId
          ? {
              ...item,
              moderationStatus: "ajustar",
            }
          : item
      )
    );
  };

  const handlePrivacyRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (privacyAction === "excluir") {
      setStudents((prev) => prev.filter((item) => item.id !== privacyTargetId));
      setPrivacyFeedback("Registro removido conforme solicitação LGPD.");
    } else {
      setStudents((prev) =>
        prev.map((item) =>
          item.id === privacyTargetId
            ? { ...item, moderationStatus: "oculto" }
            : item
        )
      );
      setPrivacyFeedback("Perfil ocultado da exibição pública conforme solicitação LGPD.");
    }
  };

  const handleTrialSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trialConsent) return;
    if (trialIsMinor && !trialGuardianName.trim()) return;
    setTrialSubmitted(true);
  };

  return (
    <div>
      <Header
        currentPage={currentPage}
        onNavigate={(page) => {
          setCurrentPage(page);
          setTrialSubmitted(false);
          setPrivacyFeedback("");
        }}
        activeRole={activeRole}
      />

      <main>
        {currentPage === "home" && (
          <section aria-label="Apresentação da academia">
            <h1>HAZÁQ C.E/JP - Academia de Jiu-Jitsu</h1>
            <p>
              <strong>ATITUDE | VONTADE | DISCIPLINA</strong> - Formação técnica, caráter,
              respeito e evolução dentro e fora do tatame nas unidades de{" "}
              <strong>Campos Elíseos</strong> e <strong>Jardim Primavera</strong>.
            </p>
            <div>
              <button type="button" onClick={() => setCurrentPage("contato")}>
                Agendar aula experimental
              </button>
              <button type="button" onClick={() => setCurrentPage("vitrine")}>
                Conhecer histórias dos alunos
              </button>
            </div>

            <section aria-label="Destaques da equipe e eventos">
              <h2>Unidades e Conquistas</h2>
              <p>
                Liderança técnica com Prof. Antônio César, Prof. César e Prof. Ezequiel,
                com eventos de destaque como o <strong>Hazaq Open</strong>, graduações e
                acompanhamento de turmas infantis, juvenis e adultas.
              </p>
              <div>
                {approvedStudents.slice(0, 3).map((student) => (
                  <StudentCard
                    key={student.id}
                    student={student}
                    onSelectStudent={handleSelectStudent}
                  />
                ))}
              </div>
            </section>
          </section>
        )}

        {currentPage === "vitrine" && (
          <section aria-label="Vitrine de alunos">
            <h1>Histórias e Conquistas dos Alunos</h1>
            <p>
              Perfis exibidos apenas mediante consentimento LGPD (e autorização do
              responsável legal quando o aluno é menor de idade).
            </p>

            <div>
              <label>
                Unidade:
                <select
                  value={unitFilter}
                  onChange={(e) => setUnitFilter(e.target.value)}
                >
                  <option value="todas">Todas</option>
                  <option value="Campos Elíseos">Campos Elíseos</option>
                  <option value="Jardim Primavera">Jardim Primavera</option>
                </select>
              </label>

              <label>
                Turma:
                <select
                  value={classFilter}
                  onChange={(e) => setClassFilter(e.target.value)}
                >
                  <option value="todas">Todas</option>
                  <option value="Infantojuvenil">Infantojuvenil</option>
                  <option value="Adulto">Adulto</option>
                </select>
              </label>

              <label>
                Tipo de conquista:
                <select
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
              <p>Nenhum perfil aprovado corresponde aos filtros selecionados.</p>
            ) : (
              <div>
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
            onBackToShowcase={() => setCurrentPage("vitrine")}
            onGoToTrial={() => setCurrentPage("contato")}
          />
        )}

        {currentPage === "unidades" && (
          <section aria-label="Unidades e equipe">
            <h1>Unidades e Equipe Técnica</h1>
            <p>
              <strong>Unidade Campos Elíseos</strong> e <strong>Unidade Jardim Primavera</strong>{" "}
              - Treinos estruturados com foco em segurança, técnica e evolução contínua.
            </p>
            <p>
              <strong>Equipe:</strong> Prof. Antônio César, Prof. César e Prof. Ezequiel.
            </p>
            <p>
              <strong>Redes oficiais:</strong> @hazaq_jiujitsu e @hazaqc.e.
            </p>
            <button type="button" onClick={() => setCurrentPage("contato")}>
              Agendar aula experimental
            </button>
          </section>
        )}

        {currentPage === "contato" && (
          <section aria-label="Agendar aula experimental e contato">
            <h1>Agendar Aula Experimental / Contato</h1>
            <p>
              Escolha a unidade e a turma de interesse. Caso seja para menor de idade,
              informe o nome do responsável legal.
            </p>

            {trialSubmitted ? (
              <div>
                <p>
                  Solicitação registrada com consentimento LGPD para{" "}
                  <strong>{trialName || "o aluno"}</strong> na unidade{" "}
                  <strong>{trialUnit}</strong> ({trialClassType}).
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setTrialSubmitted(false);
                    setTrialName("");
                    setTrialGuardianName("");
                    setTrialConsent(false);
                  }}
                >
                  Nova solicitação
                </button>
              </div>
            ) : (
              <form onSubmit={handleTrialSubmit}>
                <div>
                  <label>
                    Nome do aluno ou apelido:
                    <input
                      type="text"
                      value={trialName}
                      onChange={(e) => setTrialName(e.target.value)}
                      required
                    />
                  </label>
                </div>

                <div>
                  <label>
                    Unidade:
                    <select
                      value={trialUnit}
                      onChange={(e) => setTrialUnit(e.target.value)}
                    >
                      <option value="Campos Elíseos">Campos Elíseos</option>
                      <option value="Jardim Primavera">Jardim Primavera</option>
                    </select>
                  </label>
                </div>

                <div>
                  <label>
                    Faixa etária / turma:
                    <select
                      value={trialClassType}
                      onChange={(e) => setTrialClassType(e.target.value)}
                    >
                      <option value="Infantil">Infantil</option>
                      <option value="Juvenil">Juvenil</option>
                      <option value="Adulto">Adulto</option>
                    </select>
                  </label>
                </div>

                <div>
                  <label>
                    <input
                      type="checkbox"
                      checked={trialIsMinor}
                      onChange={(e) => setTrialIsMinor(e.target.checked)}
                    />
                    O aluno é menor de idade (exige identificação do responsável legal)
                  </label>
                </div>

                {trialIsMinor && (
                  <div>
                    <label>
                      Nome completo do responsável legal:
                      <input
                        type="text"
                        value={trialGuardianName}
                        onChange={(e) => setTrialGuardianName(e.target.value)}
                        required
                      />
                    </label>
                  </div>
                )}

                <ConsentCheckbox
                  checked={trialConsent}
                  onChange={setTrialConsent}
                  isMinorGuardianFlow={trialIsMinor}
                />

                <button type="submit" disabled={!trialConsent}>
                  Enviar solicitação de aula experimental
                </button>
              </form>
            )}
          </section>
        )}

        {currentPage === "privacidade" && (
          <section aria-label="Política de privacidade e direitos LGPD">
            <h1>Privacidade e Proteção de Dados (LGPD)</h1>
            <p>
              Dados sensíveis (condições de saúde, lesões, peso/medidas, idade exata,
              documentos e dados de contato privados) não são exibidos publicamente por
              padrão. Menores de idade exigem autorização e gestão do responsável legal.
            </p>

            <form onSubmit={handlePrivacyRequest}>
              <h2>Solicitar ocultação ou exclusão de registro</h2>
              <div>
                <label>
                  Perfil:
                  <select
                    value={privacyTargetId}
                    onChange={(e) => setPrivacyTargetId(e.target.value)}
                  >
                    {students.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.displayNameOrNickname} ({s.unitName})
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div>
                <label>
                  Ação:
                  <select
                    value={privacyAction}
                    onChange={(e) =>
                      setPrivacyAction(e.target.value as "ocultar" | "excluir")
                    }
                  >
                    <option value="ocultar">Ocultar da exibição pública</option>
                    <option value="excluir">Excluir registro</option>
                  </select>
                </label>
              </div>

              <button type="submit">Aplicar solicitação LGPD</button>
            </form>

            {privacyFeedback && <p role="status">{privacyFeedback}</p>}
          </section>
        )}

        {currentPage === "aluno-responsavel" && (
          <section aria-label="Área do aluno e responsável legal">
            <h1>Área do Aluno / Responsável Legal</h1>
            <p>
              Perfis de menores exigem aprovação do responsável legal antes de entrarem
              na fila de publicação. O titular ou responsável pode escolher exibir apelido
              ou avatar em vez de foto e solicitar alteração, ocultação ou exclusão.
            </p>
            <ul>
              {students.map((student) => (
                <li key={student.id}>
                  <strong>{student.displayNameOrNickname}</strong> - Status:{" "}
                  {student.moderationStatus} | Menor de idade:{" "}
                  {student.isMinor ? "Sim" : "Não"}
                </li>
              ))}
            </ul>
          </section>
        )}

        {currentPage === "moderacao" && (
          <section aria-label="Simulação de perfil e fila de moderação">
            <h1>Painel de Moderação - Professor / ADM</h1>
            <div>
              <label>
                Simular perfil ativo:
                <select
                  value={activeRole}
                  onChange={(e) => setActiveRole(e.target.value as UserRole)}
                >
                  <option value="visitor">Visitante</option>
                  <option value="student">Aluno</option>
                  <option value="guardian">Responsável Legal</option>
                  <option value="professor">Professor da Turma</option>
                  <option value="admin">Administrador (ADM)</option>
                </select>
              </label>

              {activeRole === "professor" && (
                <label>
                  ID do Professor:
                  <select
                    value={currentUserId}
                    onChange={(e) => setCurrentUserId(e.target.value)}
                  >
                    <option value="prof-cesar">prof-cesar (Campos Elíseos)</option>
                    <option value="prof-antonio">prof-antonio (Jardim Primavera)</option>
                  </select>
                </label>
              )}
            </div>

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

      <footer>
        <p>
          HAZÁQ C.E/JP - Campos Elíseos e Jardim Primavera | @hazaq_jiujitsu • @hazaqc.e |
          ATITUDE | VONTADE | DISCIPLINA
        </p>
      </footer>
    </div>
  );
}

export default App;
