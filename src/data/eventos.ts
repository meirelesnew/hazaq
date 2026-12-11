import type { DestaqueEvento } from "../types/destaque";
<<<<<<< Updated upstream
export const DESTAQUES_EVENTOS: DestaqueEvento[] = [
  { id: "oficina-da-luta", tipo: "evento", rotulo: "Oficina da Luta", titulo: "Uma academia, uma família", descricao: "Conheça a Oficina da Luta, parceira em destaque da HAZÁQ, com treinos na unidade Jardim Primavera.", dataLabel: "Jardim Primavera · Duque de Caxias", ctaLabel: "Ver horários e modalidades", ctaPage: "unidades", imageUrl: "/oficina-da-luta.png" },
  { id: "hazaq-open", tipo: "evento", rotulo: "Evento da equipe", titulo: "Hazaq Open", descricao: "Data e local ainda não confirmados.", dataLabel: "A confirmar", ctaLabel: "Conhecer a equipe", ctaPage: "unidades" },
  { id: "aula-experimental", tipo: "convite", rotulo: "Venha treinar", titulo: "Aula experimental", descricao: "Escolha a unidade e a turma e venha conhecer o tatame.", localLabel: "Campos Elíseos e Jardim Primavera", ctaLabel: "Agendar aula experimental", ctaPage: "contato" },
=======

export const DESTAQUES_EVENTOS: DestaqueEvento[] = [
  {
    id: "oficina-da-luta",
    tipo: "evento",
    rotulo: "Oficina da Luta + HAZÁQ",
    titulo: "Uma academia, uma família",
    descricao: "Conheça a Oficina da Luta, parceira em destaque da HAZÁQ, com horários nas unidades Campos Elíseos e Jardim Primavera.",
    dataLabel: "Duque de Caxias · RJ",
    ctaLabel: "Ver horários e modalidades",
    ctaPage: "unidades",
    imageUrl: `${import.meta.env.BASE_URL}oficina-da-luta.png`,
  },
  {
    id: "aula-experimental",
    tipo: "convite",
    rotulo: "Venha treinar",
    titulo: "Aula experimental",
    descricao: "Agende sua primeira aula e conheça a equipe no tatame.",
    localLabel: "Campos Elíseos e Jardim Primavera",
    ctaLabel: "Agendar pelo WhatsApp",
    ctaPage: "contato",
  },
>>>>>>> Stashed changes
];
