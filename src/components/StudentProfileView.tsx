import React from "react";
import type { StudentProfile } from "../types/aluno";

interface StudentProfileViewProps {
  student: StudentProfile;
  onBackToShowcase: () => void;
  onGoToTrial: () => void;
}

export const StudentProfileView: React.FC<StudentProfileViewProps> = ({
  student,
  onBackToShowcase,
  onGoToTrial,
}) => {
  if (student.moderationStatus !== "aprovado" || !student.lgpdConsentAccepted) {
    return (
      <section aria-label="Perfil indisponível">
        <p>Este perfil não está disponível para visualização pública no momento.</p>
        <button type="button" onClick={onBackToShowcase}>
          Voltar para a vitrine
        </button>
      </section>
    );
  }

  return (
    <article>
      <button type="button" onClick={onBackToShowcase}>
        Voltar para a vitrine
      </button>

      <h1>{student.displayNameOrNickname}</h1>
      <p>
        Unidade/Turma: {student.unitName} - {student.classGroup} | Tempo de treino:{" "}
        {student.trainingDuration}
      </p>

      <section aria-label="História e objetivos">
        <h2>História e objetivos</h2>
        {student.storyBeforeAcademy && (
          <p>
            <strong>Antes de entrar na academia:</strong> {student.storyBeforeAcademy}
          </p>
        )}
        <p>
          <strong>Motivação para começar:</strong> {student.motivationToStart}
        </p>
        {student.mainChallenges && (
          <p>
            <strong>Principais desafios:</strong> {student.mainChallenges}
          </p>
        )}
        <p>
          <strong>Objetivo inicial:</strong> {student.initialGoal}
        </p>
        <p>
          <strong>Próximos objetivos:</strong> {student.nextGoals}
        </p>
      </section>

      <section aria-label="Linha do tempo e conquistas">
        <h2>Linha do tempo e conquistas</h2>
        {student.achievementsSummary.length > 0 && (
          <ul>
            {student.achievementsSummary.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        )}

        <ol>
          {student.milestones
            .filter((m) => m.authorized)
            .map((milestone) => (
              <li key={milestone.id}>
                <strong>{milestone.period} - {milestone.title}</strong> ({milestone.type})
                <p>{milestone.description}</p>
              </li>
            ))}
        </ol>
      </section>

      {student.beforeAfterAuthorized && student.beforeAfterNotes && (
        <section aria-label="Antes e depois autorizado">
          <h2>Antes e depois (autorizado)</h2>
          <p>{student.beforeAfterNotes}</p>
        </section>
      )}

      {(student.studentTestimonial || student.professorTestimonial) && (
        <section aria-label="Depoimentos">
          <h2>Depoimentos</h2>
          {student.studentTestimonial && (
            <blockquote>
              <p>{student.studentTestimonial}</p>
              <footer>- {student.displayNameOrNickname}</footer>
            </blockquote>
          )}
          {student.professorTestimonial && (
            <blockquote>
              <p>{student.professorTestimonial}</p>
              <footer>- Equipe / Professor</footer>
            </blockquote>
          )}
        </section>
      )}

      <footer>
        <p>
          Conteúdo exibido com autorização conforme a LGPD (e responsável legal, quando
          aplicável). Para solicitar edição, ocultação ou remoção, acesse a área de
          Privacidade ou entre em contato com a academia.
        </p>
        <button type="button" onClick={onGoToTrial}>
          Agendar aula experimental
        </button>
      </footer>
    </article>
  );
};
