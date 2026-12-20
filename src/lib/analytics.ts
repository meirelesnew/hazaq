/**
 * Google Analytics 4, só depois do consentimento (LGPD).
 * A escolha do visitante (aceitar/recusar) fica guardada no próprio navegador.
 */
export const GA_MEASUREMENT_ID = "G-16XE855SX9";
const STORAGE_KEY = "hazaq-cookies";
const SITE_URL = "https://meirelesnew.github.io/hazaq";

export type CookieChoice = "aceito" | "recusado" | null;

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag: (...args: unknown[]) => void;
  }
}

export function getCookieChoice(): CookieChoice {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === "aceito" || value === "recusado" ? value : null;
  } catch {
    return null;
  }
}

export function saveCookieChoice(choice: CookieChoice): void {
  try {
    if (choice === null) window.localStorage.removeItem(STORAGE_KEY);
    else window.localStorage.setItem(STORAGE_KEY, choice);
  } catch {
    // Navegador bloqueou o armazenamento: a escolha vale só até recarregar a página.
  }
}

let loaded = false;

/** Carrega o Google Analytics (uma única vez). Só chame depois do "Aceitar". */
export function loadAnalytics(): void {
  if (loaded || typeof document === "undefined") return;
  loaded = true;
  (window as unknown as Record<string, unknown>)[`ga-disable-${GA_MEASUREMENT_ID}`] = false;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(..._args: unknown[]) {
    // O Google exige o objeto "arguments" (e não uma lista) na fila de eventos.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer.push(arguments);
  };
  window.gtag("js", new Date());
  // Os acessos às páginas são enviados por trackPageView (o site troca de página sem recarregar).
  window.gtag("config", GA_MEASUREMENT_ID, { send_page_view: false });

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  document.head.appendChild(script);
}

/** Para de medir e apaga os cookies do Analytics (quando o visitante recusa ou muda de ideia). */
export function disableAnalytics(): void {
  (window as unknown as Record<string, unknown>)[`ga-disable-${GA_MEASUREMENT_ID}`] = true;
  const names = ["_ga", `_ga_${GA_MEASUREMENT_ID.replace("G-", "")}`];
  const past = "Thu, 01 Jan 1970 00:00:00 GMT";
  for (const name of names) {
    document.cookie = `${name}=; expires=${past}; path=/`;
  }
}

function canTrack(): boolean {
  return loaded && getCookieChoice() === "aceito" && typeof window.gtag === "function";
}

/** Registra a visualização de uma página do site (endereço virtual, ex.: /vitrine). */
export function trackPageView(path: string, title: string): void {
  if (!canTrack()) return;
  window.gtag("event", "page_view", {
    page_title: title,
    page_location: `${SITE_URL}${path}`,
  });
}

export function trackEvent(name: string, params?: Record<string, unknown>): void {
  if (!canTrack()) return;
  window.gtag("event", name, params ?? {});
}
