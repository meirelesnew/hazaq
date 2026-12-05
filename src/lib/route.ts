const ATHLETE_HASH = /^#\/atleta\/([A-Za-z0-9_-]{1,100})$/;

/** "#/atleta/abc123" -> "abc123" (ou null se não for um link de currículo). */
export function parseAthleteHash(hash: string): string | null {
  const match = ATHLETE_HASH.exec(hash);
  return match ? match[1] : null;
}

export function athleteHash(studentId: string): string {
  return `#/atleta/${studentId}`;
}

/** Link completo e compartilhável do currículo (funciona no GitHub Pages). */
export function athleteUrl(
  studentId: string,
  location: Pick<Location, "origin" | "pathname"> = window.location
): string {
  return `${location.origin}${location.pathname}${athleteHash(studentId)}`;
}
