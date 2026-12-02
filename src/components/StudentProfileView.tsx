import React from "react";
import type { StudentProfile, TimelineMilestone } from "../types/aluno";
import { Avatar } from "./Avatar";
import { trainingLabel } from "../lib/training";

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

export const StudentProfileView: React.FC<StudentProfileViewProps> = ({
  student,
  onBackToShowcase,
  onGoToTrial,
}) => {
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

  const authorizedMilestones = student.milestones.filter((item) => item.authorized);

  return (
    <article className="container page profile">
      <button type="button" className="link-btn" onClick={onBackToShowcase}>
        Voltar para os atletas
      </button>

      <div className="profile__hero">
        <Avatar student={student} size="xl" />
        <div>
          <h1 className="profile__name">{student.displayNameOrNickname}</h1>
          <p className="profile__meta">
            {student.unitName}, turma {student.classGroup}
          </p>
          <p className="profile__meta">
            {student.belt ? `Faixa ${student.belt.toLowerCase()}, ` : ""}treina há{" "}
            {trainingLabel(student)}
          </p>
        </div>
      </div>

      <div className="profile__body">
        <section aria-label="História e objetivos">
          <h2>História e objetivos</h2>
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
            <div>
              <dt>Objetivo inicial</dt>
              <dd>{student.initialGoal}</dd>
            </div>
            <div>
              <dt>Próximos objetivos</dt>
              <dd>{student.nextGoals}</dd>
            </div>
          </dl>
        </section>

        <section aria-label="Linha do tempo e conquistas">
          <h2>Linha do tempo e conquistas</h2>
          {authorizedMilestones.length === 0 && student.achievementsSummary.length > 0 && (
            <ul className="achievements">
              {student.achievementsSummary.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}

          {authorizedMilestones.length > 0 && (
            <ol className="timeline">
              {authorizedMilestones.map((milestone) => (
                <li key={milestone.id} className="timeline__item">
                  <p className="timeline__period">
                    {milestone.period}, {TYPE_LABEL[milestone.type]}
                  </p>
                  <p className="timeline__title">{milestone.title}</p>
                  <p className="timeline__text">{milestone.description}</p>
                </li>
              ))}
            </ol>
          )}
        </section>

        {student.beforeAfterAuthorized && student.beforeAfterNotes && (
          <section aria-label="Antes e depois autorizado">
            <h2>Antes e depois (autorizado)</h2>
            <p className="profile__text">{student.beforeAfterNotes}</p>
          </section>
        )}

        {(student.studentTestimonial || student.professorTestimonial) && (
          <section aria-label="Depoimentos">
            <h2>Depoimentos</h2>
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

      <footer className="profile__footer">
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
