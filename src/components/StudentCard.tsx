import React from "react";
import type { StudentProfile } from "../types/aluno";
import { Avatar } from "./Avatar";
import { trainingLabel } from "../lib/training";
import { beltShort } from "../lib/belts";
import { BeltBadge } from "./BeltBadge";

interface StudentCardProps {
  student: StudentProfile;
  onSelectStudent: (studentId: string) => void;
}

export const StudentCard: React.FC<StudentCardProps> = ({
  student,
  onSelectStudent,
}) => {
  return (
    <article className="athlete">
      <Avatar student={student} size="md" />
      <div className="athlete__info">
        <h3 className="athlete__name">{student.displayNameOrNickname}</h3>
        <p className="athlete__meta">{student.unitName}</p>
        <p className="athlete__meta">
          {student.classGroup}, treina há {trainingLabel(student)}
        </p>
        {student.belt && (
          <div className="athlete__belt">
            <BeltBadge belt={student.belt} stripes={student.stripes} size="sm" />
            <span className="athlete__meta">{beltShort(student.belt, student.stripes)}</span>
          </div>
        )}
        {student.achievementsSummary.length > 0 && (
          <p className="athlete__highlight">{student.achievementsSummary[0]}</p>
        )}
        <button
          type="button"
          className="link-btn"
          onClick={() => onSelectStudent(student.id)}
        >
          Ler a história completa
        </button>
      </div>
    </article>
  );
};
