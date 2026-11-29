import React from "react";
import type { StudentProfile } from "../types/aluno";

function getInitials(name: string): string {
  const parts = name
    .replace(/\(.*?\)/g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "?";
  const [first, second] = parts;
  const letters = second ? first[0] + second[0] : first.slice(0, 2);
  return letters.toUpperCase();
}

interface AvatarProps {
  student: StudentProfile;
  size?: "md" | "lg" | "xl";
}

export const Avatar: React.FC<AvatarProps> = ({ student, size = "md" }) => {
  const showPhoto =
    !student.useAvatarInsteadOfPhoto && Boolean(student.avatarOrPhotoUrl);

  if (showPhoto) {
    return (
      <img
        className={`avatar avatar--${size}`}
        src={student.avatarOrPhotoUrl}
        alt={`Foto autorizada de ${student.displayNameOrNickname}`}
        loading="lazy"
      />
    );
  }

  return (
    <div className={`avatar avatar--${size}`} aria-hidden="true">
      {getInitials(student.displayNameOrNickname)}
    </div>
  );
};
