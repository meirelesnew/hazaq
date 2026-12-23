/**
 * Textos de consentimento LGPD exibidos no cadastro do atleta.
 * A versão é gravada junto com o aceite (área privada) para comprovar o que foi aceito.
 * Ao alterar qualquer texto abaixo, mude também a CONSENT_VERSION.
 * Antes de divulgar o site, o texto final deve passar por revisão jurídica.
 */
export const CONSENT_VERSION = "2026-12-02-v1";

export const CONSENT_TEXT_ADULT =
  "Autorizo a publicação neste site do apelido ou nome que informei, da minha história e das minhas conquistas, depois da aprovação do professor. Entendo que não serão exibidos dados de saúde, medidas, documentos nem contatos, que o meu contato fica guardado em área privada da equipe e que posso pedir edição, ocultação ou exclusão a qualquer momento, conforme a Política de Privacidade (LGPD).";

export const CONSENT_TEXT_GUARDIAN =
  "Declaro ser o responsável legal pelo(a) menor cadastrado(a) e autorizo a publicação neste site do apelido ou nome informado, da história e das conquistas, depois da aprovação do professor. Entendo que não serão exibidos dados de saúde, medidas, documentos, escola nem contatos, que o meu contato fica guardado em área privada da equipe e que posso pedir edição, ocultação ou exclusão a qualquer momento, conforme a Política de Privacidade (LGPD). Vou entregar à academia o Termo de Autorização assinado.";

/** Autorização específica da foto de perfil (separada do consentimento geral). */
export const PHOTO_CONSENT_ADULT =
  "Autorizo a publicação da foto que escolhi como foto de perfil neste site, depois da aprovação do professor. Posso trocar a foto ou voltar às iniciais a qualquer momento.";

export const PHOTO_CONSENT_GUARDIAN =
  "Como responsável legal, autorizo a publicação da foto escolhida como foto de perfil do(a) menor neste site, depois da aprovação do professor. Confirmo que a foto mostra só o(a) atleta e que posso pedir a troca ou a remoção a qualquer momento.";

/** Autorização das fotos de campeonato enviadas para a galeria do perfil. */
export const GALLERY_CONSENT_ADULT =
  "Autorizo a publicação das fotos que eu enviar neste perfil, depois da aprovação do professor. Posso trocar ou remover as fotos quando quiser.";

export const GALLERY_CONSENT_GUARDIAN =
  "Como responsável legal, autorizo a publicação das fotos que eu enviar neste perfil do(a) menor, depois da aprovação do professor. Confirmo que tenho a autorização de imagem de todas as pessoas que aparecem nelas e que posso pedir a troca ou a remoção a qualquer momento.";

/** Chat da academia: regras de conduta e autorização (versão guardada junto com o pedido). */
export const CHAT_CONSENT_VERSION = "2026-12";

export const CHAT_RULES: string[] = [
  "Trate todos com respeito. Ofensas, bullying, discriminação, ameaças, palavrões e conteúdo sexual não são permitidos.",
  "Não compartilhe telefone, endereço, e-mail, links ou dados pessoais seus ou de outras pessoas.",
  "O chat é só de texto, sem fotos, vídeos ou mensagens privadas entre participantes.",
  "Os professores e o administrador acompanham o chat, podem apagar mensagens e silenciar ou bloquear quem não seguir as regras.",
  "As mensagens são guardadas por 30 dias e depois apagadas. Qualquer participante pode denunciar uma mensagem.",
];

export const CHAT_CONSENT_ADULT =
  "Tenho 18 anos ou mais, li as regras do chat e concordo com elas. Autorizo o uso do meu nome e do apelido escolhido para a moderação do chat da academia (LGPD).";

export const CHAT_CONSENT_GUARDIAN =
  "Sou o responsável legal pelo(a) menor indicado, li as regras do chat e autorizo a participação dele(a) usando esta conta, sob a minha supervisão. Posso pedir a saída do chat e a exclusão dos dados a qualquer momento (LGPD).";
