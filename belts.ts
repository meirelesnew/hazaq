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

export type Belt = (typeof BELTS)[number];

interface BeltInfo {
  /** Emoji da cor (não existe emoji de faixa; o quadrado colorido é o mais próximo). */
  emoji: string;
  /** Cor do corpo da faixa. */
  color: string;
  /** Cor da ponta (barra) onde ficam os graus: preta, e vermelha na faixa preta. */
  patch: string;
}

const BELT_INFO: Record<Belt, BeltInfo> = {
  Branca: { emoji: "⬜", color: "#ffffff", patch: "#121316" },
  Cinza: { emoji: "🩶", color: "#8d9199", patch: "#121316" },
  Amarela: { emoji: "🟨", color: "#f5c400", patch: "#121316" },
  Laranja: { emoji: "🟧", color: "#f28c28", patch: "#121316" },
  Verde: { emoji: "🟩", color: "#2e9e4f", patch: "#121316" },
  Azul: { emoji: "🟦", color: "#1f5fbf", patch: "#121316" },
  Roxa: { emoji: "🟪", color: "#6b3fa0", patch: "#121316" },
  Marrom: { emoji: "🟫", color: "#6f4e37", patch: "#121316" },
  Preta: { emoji: "⬛", color: "#121316", patch: "#d7262e" },
};

export function isBelt(value: string | undefined): value is Belt {
  return value !== undefined && (BELTS as readonly string[]).includes(value);
}

export function beltInfo(belt: string | undefined): BeltInfo | null {
  return isBelt(belt) ? BELT_INFO[belt] : null;
}

/** "Azul" -> "🟦 Azul" (para listas de escolha). */
export function beltOptionLabel(belt: string): string {
  const info = beltInfo(belt);
  return info ? `${info.emoji} ${belt}` : belt;
}

/** Faixas pretas vão até o 6º grau; as demais até o 4º. */
export function maxStripes(belt: string | undefined): number {
  return belt === "Preta" ? 6 : 4;
}

export function clampStripes(belt: string | undefined, stripes: number | undefined): number {
  const value = Number.isFinite(stripes) ? Math.trunc(stripes as number) : 0;
  return Math.max(0, Math.min(value, maxStripes(belt)));
}

export function stripesText(stripes: number | undefined): string {
  if (!stripes || stripes < 1) return "sem graus";
  return stripes === 1 ? "1 grau" : `${stripes} graus`;
}

/** "Faixa azul, 2 graus" (texto para leitores de tela e para o currículo). */
export function beltText(belt: string | undefined, stripes?: number): string {
  if (!isBelt(belt)) return "";
  const count = clampStripes(belt, stripes);
  return count > 0
    ? `Faixa ${belt.toLowerCase()}, ${stripesText(count)}`
    : `Faixa ${belt.toLowerCase()}`;
}

/** "🟦 Azul, 2 graus" (resumo curto com emoji). */
export function beltShort(belt: string | undefined, stripes?: number): string {
  if (!isBelt(belt)) return "";
  const count = clampStripes(belt, stripes);
  return count > 0
    ? `${BELT_INFO[belt].emoji} ${belt}, ${stripesText(count)}`
    : `${BELT_INFO[belt].emoji} ${belt}`;
}
