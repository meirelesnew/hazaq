import React from "react";
import type { StudentProfile } from "../types/aluno";

interface StudentCardProps {
  student: StudentProfile;
  onSelectStudent: (studentId: string) => void;
}

export const StudentCard: React.FC<StudentCardProps> = ({
  student,
  onSelectStudent,
}) => {
  const showPhoto =
    !student.useAvatarInsteadOfPhoto && Boolean(student.avatarOrPhotoUrl);

  return (
    <article>
      {showPhoto ? (
        <img
          src={student.avatarOrPhotoUrl}
          alt={`Foto autorizada de ${student.displayNameOrNickname}`}
          loading="lazy"
        />
      ) : (
        <div aria-hidden="true">{student.displayNameOrNickname.slice(0, 2).toUpperCase()}</div>
      )}

      <h3>{student.displayNameOrNickname}</h3>
      <p>
        {student.unitName} • {student.classGroup}
      </p>
      <p>Tempo de treino: {student.trainingDuration}</p>

      {student.achievementsSummary.length > 0 && (
        <p>Destaque: {student.achievementsSummary[0]}</p>
      )}

      <button type="button" onClick={() => onSelectStudent(student.id)}>
        Ver história completa
      </button>
    </article>
  );
};
