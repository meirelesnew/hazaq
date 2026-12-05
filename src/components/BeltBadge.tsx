import React from "react";
import { beltInfo, beltText, clampStripes } from "../lib/belts";

interface BeltBadgeProps {
  belt?: string;
  stripes?: number;
  size?: "sm" | "lg";
}

/** Desenho da faixa: corpo colorido e, na ponta, a barra com as listras dos graus. */
export const BeltBadge: React.FC<BeltBadgeProps> = ({ belt, stripes = 0, size = "sm" }) => {
  const info = beltInfo(belt);
  if (!info) return null;

  const count = clampStripes(belt, stripes);
  const outline = belt === "Branca" ? "#b9bcc6" : "rgba(0,0,0,0.25)";

  return (
    <svg
      className={`belt-badge belt-badge--${size}`}
      viewBox="0 0 200 34"
      role="img"
      aria-label={beltText(belt, count)}
    >
      <rect x="1" y="6" width="198" height="22" rx="3" fill={info.color} stroke={outline} />
      <rect x="122" y="6" width="54" height="22" fill={info.patch} />
      {Array.from({ length: count }, (_, index) => (
        <rect key={index} x={129 + index * 7.5} y="6" width="4" height="22" fill="#ffffff" />
      ))}
    </svg>
  );
};
