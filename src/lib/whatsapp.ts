/**
 * WhatsApp da Oficina da Luta (vale para as duas unidades).
 * Formato do wa.me: 55 + DDD + número, só dígitos (celular do Brasil = 13 dígitos).
 */
export const WHATSAPP_NUMBER = "5521979250406";
export const WHATSAPP_DISPLAY = "(21) 97925-0406";

export const TRIAL_FALLBACK_MESSAGE = "Olá! Quero agendar uma aula experimental na Oficina da Luta.";

/** Link do WhatsApp; com mensagem pré-preenchida quando informada. */
export function whatsappUrl(message?: string): string {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export interface TrialMessageData {
  name: string;
  unit: string;
  classType: string;
  contact: string;
  isMinor: boolean;
  guardianName: string;
}

export function buildTrialMessage(data: TrialMessageData): string {
  return [
    TRIAL_FALLBACK_MESSAGE,
    `Nome: ${data.name.trim()}`,
    `Unidade: ${data.unit}`,
    `Turma: ${data.classType}`,
    `Contato: ${data.contact.trim()}`,
    ...(data.isMinor ? [`Aluno menor de idade; responsável: ${data.guardianName.trim()}`] : []),
  ].join("\n");
}

/** O mínimo que precisamos de uma aba aberta pelo navegador (facilita o teste). */
export interface WhatsappTabLike {
  opener: unknown;
  location: { href: string };
  close: () => void;
}

export type TrialSaveStatus = "saved" | "failed" | "skipped";

export interface TrialFlowResult {
  /** "skipped" = sem Firebase (modo demonstração): nada foi gravado. */
  saveStatus: TrialSaveStatus;
  /** false = o navegador bloqueou a aba; a tela de confirmação oferece o botão do WhatsApp. */
  whatsappOpened: boolean;
}

/**
 * Fluxo da aula experimental:
 * 1) abre a aba do WhatsApp JÁ NO CLIQUE (síncrono). Depois de um `await` o Safari/iPhone
 *    e alguns Chrome móveis bloqueiam janelas novas;
 * 2) grava a solicitação (se houver Firebase). Falhar aqui NÃO impede o WhatsApp,
 *    porque falar com a equipe é o objetivo principal (e sem internet a gravação não termina,
 *    por isso existe um limite de espera);
 * 3) manda a aba para o WhatsApp com a mensagem pronta.
 */
/** Sem internet o Firestore não rejeita: a gravação fica pendente. Por isso há um limite de espera. */
export const SAVE_TIMEOUT_MS = 8000;

export async function sendTrialRequest(params: {
  save: (() => Promise<void>) | null;
  openTab: () => WhatsappTabLike | null;
  url: string;
  saveTimeoutMs?: number;
}): Promise<TrialFlowResult> {
  const tab = params.openTab();

  let saveStatus: TrialSaveStatus = "skipped";
  if (params.save) {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      await Promise.race([
        params.save(),
        new Promise<never>((_, reject) => {
          timer = setTimeout(
            () => reject(new Error("tempo esgotado ao registrar a solicitação")),
            params.saveTimeoutMs ?? SAVE_TIMEOUT_MS
          );
        }),
      ]);
      saveStatus = "saved";
    } catch (error) {
      console.warn("Falha ao registrar a solicitação:", error);
      saveStatus = "failed";
    } finally {
      if (timer !== undefined) clearTimeout(timer);
    }
  }

  let whatsappOpened = false;
  if (tab) {
    try {
      tab.opener = null; // a aba do WhatsApp não deve conseguir controlar o site
      tab.location.href = params.url;
      whatsappOpened = true;
    } catch {
      try {
        tab.close();
      } catch {
        /* nada a fazer */
      }
    }
  }
  return { saveStatus, whatsappOpened };
}
