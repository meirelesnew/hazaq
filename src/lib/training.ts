import type { StudentProfile } from "../types/aluno";

export const BELTS = [
  "Branca",
  "Cinza",
  "Amarela",
  "Laranja",
  "Verde",
  "Azul",
  "Roxa",
  "Marrom",
  "Preta",
] as const;

/** Meses completos entre "AAAA-MM" e hoje (ou null se a data for inválida ou futura). */
export function monthsSince(startMonth: string, now: Date = new Date()): number | null {
  const match = /^(\d{4})-(\d{2})$/.exec(startMonth);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  if (month < 1 || month > 12) return null;
  const diff = (now.getFullYear() - year) * 12 + (now.getMonth() + 1 - month);
  return diff < 0 ? null : diff;
}

/** 14 -> "1 ano e 2 meses". */
export function formatTrainingTime(totalMonths: number): string {
  if (totalMonths < 1) return "menos de 1 mês";
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  const parts: string[] = [];
  if (years > 0) parts.push(years === 1 ? "1 ano" : `${years} anos`);
  if (months > 0) parts.push(months === 1 ? "1 mês" : `${months} meses`);
  return parts.join(" e ");
}

/** Tempo de treino para exibir: calculado pela data de início quando existir. */
export function trainingLabel(
  student: Pick<StudentProfile, "trainingStartDate" | "trainingDuration">
): string {
  if (student.trainingStartDate) {
    const months = monthsSince(student.trainingStartDate);
    if (months !== null) return formatTrainingTime(months);
  }
  return student.trainingDuration;
}

/** Mês atual no formato AAAA-MM (limite do campo de data). */
export function currentMonth(now: Date = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}
