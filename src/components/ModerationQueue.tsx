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
      <section aria-label="Acesso restrito">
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
    <section aria-label="Fila de aprovação de alunos">
      <h2>Fila de Aprovação ({role === "admin" ? "ADM" : "Professor da Turma"})</h2>
      <p>
        Regra ativa: basta a aprovação de <strong>1 avaliador</strong> (professor da
        turma do aluno ou ADM) após confirmação do consentimento LGPD.
      </p>

      {visibleStudents.length === 0 ? (
        <p>Não há envios pendentes no momento.</p>
      ) : (
        <ul>
          {visibleStudents.map((student) => {
            const canPublish =
              student.lgpdConsentAccepted &&
              (!student.isMinor || student.guardianApprovalStatus === "aprovado");

            return (
              <li key={student.id}>
                <strong>{student.displayNameOrNickname}</strong> - {student.unitName} /{" "}
                {student.classGroup} ({student.trainingDuration})
                <div>
                  <button
                    type="button"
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
                  <small>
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
