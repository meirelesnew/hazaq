import React, { useState } from "react";
import type { Placement, StudentProfile, TimelineMilestone } from "../types/aluno";
import { Avatar } from "./Avatar";
import { PhotoGallery } from "./PhotoGallery";
import { BeltBadge } from "./BeltBadge";
import { trainingLabel } from "../lib/training";
import { beltShort } from "../lib/belts";
import { athleteUrl } from "../lib/route";

interface StudentProfileViewProps {
  student: StudentProfile;
  onBackToShowcase: () => void;
  onGoToTrial: () => void;
}

const TYPE_LABEL: Record<TimelineMilestone["type"], string> = {
  graduacao: "Graduação",
  campeonato: "Campeonato",
  marco: "Marco de evolução",
};

const PLACEMENT_LABEL: Record<Placement, string> = {
  ouro: "🥇 1º lugar",
  prata: "🥈 2º lugar",
  bronze: "🥉 3º lugar",
  participacao: "Participação",
};

const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

/** "2026-10" -> "out/2026" */
function formatMonth(value: string | undefined): string {
  const match = value ? /^(\d{4})-(\d{2})$/.exec(value) : null;
  if (!match) return "";
  const month = Number(match[2]);
  return month >= 1 && month <= 12 ? `${MONTHS[month - 1]}/${match[1]}` : "";
}

export const StudentProfileView: React.FC<StudentProfileViewProps> = ({
  student,
  onBackToShowcase,
  onGoToTrial,
}) => {
  const [shareMessage, setShareMessage] = useState("");

  if (student.moderationStatus !== "aprovado" || !student.lgpdConsentAccepted) {
    return (
      <section className="container page" aria-label="Perfil indisponível">
        <p className="page__lead">
          Este perfil não está disponível para visualização pública no momento.
        </p>
        <p style={{ marginTop: "1.5rem" }}>
          <button type="button" className="btn btn--ghost" onClick={onBackToShowcase}>
            Voltar para os atletas
          </button>
        </p>
      </section>
    );
  }

  const url = athleteUrl(student.id);
  const authorizedMilestones = student.milestones.filter((item) => item.authorized);
  const graduations = authorizedMilestones.filter((item) => item.type === "graduacao");
  const otherMilestones = authorizedMilestones.filter((item) => item.type !== "graduacao");
  const competitions = student.competitions ?? [];
  const courses = student.courses ?? [];
  const since = formatMonth(student.trainingStartDate);

  const counts: Record<Placement, number> = { ouro: 0, prata: 0, bronze: 0, participacao: 0 };
  for (const competition of competitions) counts[competition.placement] += 1;

  const handleShare = async () => {
    const title = `Currículo de ${student.displayNameOrNickname} | HAZÁQ C.E/JP`;
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setShareMessage("Link copiado. É só colar na conversa.");
    } catch {
      setShareMessage(`Copie este link: ${url}`);
    }
  };

  return (
    <article className="container page profile cv">
      <button type="button" className="link-btn no-print" onClick={onBackToShowcase}>
        Voltar para os atletas
      </button>

      <header className="cv__header">
        <Avatar student={student} size="xl" />
        <div className="cv__id">
          <p className="cv__kicker">Currículo do atleta</p>
          <h1 className="profile__name">{student.displayNameOrNickname}</h1>
          <p className="profile__meta">
            {student.unitName}, turma {student.classGroup}
          </p>
          <p className="profile__meta">
            Treina há {trainingLabel(student)}
            {since ? ` (desde ${since})` : ""}
          </p>
          {student.belt && (
            <div className="cv__belt">
              <BeltBadge belt={student.belt} stripes={student.stripes} size="lg" />
              <p className="cv__belt-text">{beltShort(student.belt, student.stripes)}</p>
            </div>
          )}
        </div>
      </header>

      <div className="cv__actions no-print">
        <button type="button" className="btn btn--primary btn--sm" onClick={() => void handleShare()}>
          Compartilhar link
        </button>
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => window.print()}>
          Baixar em PDF
        </button>
        {shareMessage && (
          <span className="cv__share-message" role="status">
            {shareMessage}
          </span>
        )}
      </div>
      <p className="print-only cv__print-url">Currículo online: {url}</p>

      <div className="cv__body">
        <section className="cv__section" aria-labelledby="cv-resumo">
          <h2 id="cv-resumo">Resumo e trajetória</h2>
          <dl className="story">
            {student.storyBeforeAcademy && (
              <div>
                <dt>Antes de entrar na academia</dt>
                <dd>{student.storyBeforeAcademy}</dd>
              </div>
            )}
            <div>
              <dt>Motivação para começar</dt>
              <dd>{student.motivationToStart}</dd>
            </div>
            {student.mainChallenges && (
              <div>
                <dt>Principais desafios</dt>
                <dd>{student.mainChallenges}</dd>
              </div>
            )}
          </dl>
        </section>

        <PhotoGallery studentId={student.id} />

        {(student.belt || graduations.length > 0) && (
          <section className="cv__section" aria-labelledby="cv-graduacoes">
            <h2 id="cv-graduacoes">Graduações</h2>
            {student.belt && (
              <p className="cv__current">
                Faixa atual: <strong>{beltShort(student.belt, student.stripes)}</strong>
              </p>
            )}
            {graduations.length > 0 && (
              <ol className="timeline">
                {graduations.map((milestone) => (
                  <li key={milestone.id} className="timeline__item">
                    <p className="timeline__period">{milestone.period}</p>
                    <p className="timeline__title">{milestone.title}</p>
                    {milestone.description && (
                      <p className="timeline__text">{milestone.description}</p>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </section>
        )}

        {competitions.length > 0 && (
          <section className="cv__section" aria-labelledby="cv-competicoes">
            <h2 id="cv-competicoes">Competições</h2>
            <p className="cv__medals">
              <span>🥇 {counts.ouro}</span>
              <span>🥈 {counts.prata}</span>
              <span>🥉 {counts.bronze}</span>
              <span className="cv__medals-total">
                {competitions.length} {competitions.length === 1 ? "competição" : "competições"}
              </span>
            </p>
            <div className="table-wrap">
              <table className="table">
                <caption className="sr-only">Competições disputadas</caption>
                <thead>
                  <tr>
                    <th scope="col">Ano</th>
                    <th scope="col">Campeonato</th>
                    <th scope="col">Categoria</th>
                    <th scope="col">Resultado</th>
                  </tr>
                </thead>
                <tbody>
                  {competitions.map((competition) => (
                    <tr key={competition.id}>
                      <td>{competition.year}</td>
                      <td>{competition.name}</td>
                      <td>{competition.category}</td>
                      <td>{PLACEMENT_LABEL[competition.placement]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {courses.length > 0 && (
          <section className="cv__section" aria-labelledby="cv-cursos">
            <h2 id="cv-cursos">Cursos e seminários</h2>
            <ul className="achievements">
              {courses.map((course) => (
                <li key={course.id}>
                  {course.year ? `${course.year}: ` : ""}
                  {course.title}
                </li>
              ))}
            </ul>
          </section>
        )}

        {student.playStyle && (
          <section className="cv__section" aria-labelledby="cv-estilo">
            <h2 id="cv-estilo">Estilo de jogo e pontos fortes</h2>
            <p className="profile__text">{student.playStyle}</p>
          </section>
        )}

        {(otherMilestones.length > 0 ||
          (authorizedMilestones.length === 0 &&
            competitions.length === 0 &&
            student.achievementsSummary.length > 0)) && (
          <section className="cv__section" aria-labelledby="cv-marcos">
            <h2 id="cv-marcos">Marcos e conquistas</h2>
            {otherMilestones.length > 0 ? (
              <ol className="timeline">
                {otherMilestones.map((milestone) => (
                  <li key={milestone.id} className="timeline__item">
                    <p className="timeline__period">
                      {milestone.period}, {TYPE_LABEL[milestone.type]}
                    </p>
                    <p className="timeline__title">{milestone.title}</p>
                    {milestone.description && (
                      <p className="timeline__text">{milestone.description}</p>
                    )}
                  </li>
                ))}
              </ol>
            ) : (
              <ul className="achievements">
                {student.achievementsSummary.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </section>
        )}

        <section className="cv__section" aria-labelledby="cv-objetivos">
          <h2 id="cv-objetivos">Objetivos</h2>
          <dl className="story">
            <div>
              <dt>Objetivo ao começar</dt>
              <dd>{student.initialGoal}</dd>
            </div>
            <div>
              <dt>Próximos objetivos</dt>
              <dd>{student.nextGoals}</dd>
            </div>
          </dl>
        </section>

        {student.beforeAfterAuthorized && student.beforeAfterNotes && (
          <section className="cv__section" aria-labelledby="cv-antes-depois">
            <h2 id="cv-antes-depois">Antes e depois (autorizado)</h2>
            <p className="profile__text">{student.beforeAfterNotes}</p>
          </section>
        )}

        {(student.studentTestimonial || student.professorTestimonial) && (
          <section className="cv__section" aria-labelledby="cv-depoimentos">
            <h2 id="cv-depoimentos">Depoimentos</h2>
            <div className="quotes">
              {student.studentTestimonial && (
                <blockquote className="quote">
                  <p>{student.studentTestimonial}</p>
                  <footer>{student.displayNameOrNickname}</footer>
                </blockquote>
              )}
              {student.professorTestimonial && (
                <blockquote className="quote">
                  <p>{student.professorTestimonial}</p>
                  <footer>Equipe e professor</footer>
                </blockquote>
              )}
            </div>
          </section>
        )}
      </div>

      <footer className="profile__footer no-print">
        <p className="notice">
          Conteúdo exibido com autorização conforme a LGPD (e do responsável legal, quando
          aplicável). Para solicitar edição, ocultação ou remoção, acesse a página de
          Privacidade ou fale com a academia.
        </p>
        <button type="button" className="btn btn--primary" onClick={onGoToTrial}>
          Agendar aula experimental
        </button>
      </footer>
    </article>
  );
};
