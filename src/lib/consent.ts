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
