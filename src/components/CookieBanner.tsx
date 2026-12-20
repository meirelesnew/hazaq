import React from "react";
import type { CookieChoice } from "../lib/analytics";
import "./CookieBanner.css";

interface CookieBannerProps {
  choice: CookieChoice;
  onChoose: (choice: "aceito" | "recusado") => void;
  onLearnMore: () => void;
}

/** Aviso de cookies de estatística (Google Analytics). Some depois que o visitante escolhe. */
export const CookieBanner: React.FC<CookieBannerProps> = ({ choice, onChoose, onLearnMore }) => {
  if (choice !== null) return null;

  return (
    <div className="cookie-banner" role="region" aria-label="Aviso de cookies">
      <p className="cookie-banner__text">
        Usamos cookies de estatística (Google Analytics) para entender como o site é usado e
        melhorá-lo. Eles só funcionam se você aceitar.{" "}
        <button type="button" className="link-btn" onClick={onLearnMore}>
          Saiba mais
        </button>
      </p>
      <div className="cookie-banner__actions">
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => onChoose("recusado")}>
          Recusar
        </button>
        <button type="button" className="btn btn--primary btn--sm" onClick={() => onChoose("aceito")}>
          Aceitar
        </button>
      </div>
    </div>
  );
};
