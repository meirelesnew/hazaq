import React from "react";
import type { StudentProfile, UserRole } from "../types/aluno";

interface ModerationQueueProps {
  role: UserRole;
  currentUserId: string;
  students: StudentProfile[];
  onApprove: (studentId: string, approverLabel: string) => void;
  onRequestAdjustment: (studentId: string, reason: string) => void;
}

export const ModerationQueue: React.FC<ModerationQueueProps> = ({
  role,
  currentUserId,
  students,
  onApprove,
  onRequestAdjustment,
}) => {
  if (role !== "professor" && role !== "admin") {
    return (
      <section className="panel" aria-label="Acesso restrito">
        <p>Área restrita a professores autorizados e à administração.</p>
      </section>
    );
  }

  const visibleStudents = students.filter((item) => {
    const isPending = item.moderationStatus === "aguardando_aprovacao";
    if (!isPending) return false;
    if (role === "admin") return true;
    return item.assignedProfessorId === currentUserId;
  });

  return (
    <section className="panel" aria-label="Fila de aprovação de alunos">
      <h2 className="panel__title">
        Fila de aprovação ({role === "admin" ? "ADM" : "Professor da turma"})
      </h2>
      <p className="panel__text">
        Regra ativa: basta a aprovação de <strong>1 avaliador</strong> (professor da turma do
        aluno ou ADM) após confirmação do consentimento LGPD.
      </p>

      {visibleStudents.length === 0 ? (
        <p className="panel__text">Não há envios pendentes no momento.</p>
      ) : (
        <ul className="queue">
          {visibleStudents.map((student) => {
            const canPublish =
              student.lgpdConsentAccepted &&
              (!student.isMinor || student.guardianApprovalStatus === "aprovado");

            return (
              <li key={student.id} className="queue__item">
                <strong>{student.displayNameOrNickname}</strong>
                <span className="queue__meta">
                  {student.unitName}, {student.classGroup} (treina há {student.trainingDuration})
                </span>
                <div className="queue__actions">
                  <button
                    type="button"
                    className="btn btn--primary btn--sm"
                    disabled={!canPublish}
                    onClick={() =>
                      onApprove(
                        student.id,
                        role === "admin" ? "ADM" : `Professor (${currentUserId})`
                      )
                    }
                  >
                    Aprovar publicação
                  </button>
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={() =>
                      onRequestAdjustment(
                        student.id,
                        "Ajuste solicitado na revisão de conteúdo/LGPD."
                      )
                    }
                  >
                    Solicitar ajuste
                  </button>
                </div>
                {!canPublish && (
                  <small className="queue__hint">
                    Aguardando aceite LGPD ou aprovação prévia do responsável legal.
                  </small>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};
