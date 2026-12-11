import type { DestaqueEvento } from "../types/destaque";

export const DESTAQUES_EVENTOS: DestaqueEvento[] = [
  {
    id: "oficina-da-luta",
    tipo: "evento",
    rotulo: "Oficina da Luta + HAZÁQ",
    titulo: "Uma academia, uma família",
    descricao:
      "Conheça a Oficina da Luta, parceira em destaque da HAZÁQ, com horários nas unidades Campos Elíseos e Jardim Primavera.",
    dataLabel: "Duque de Caxias · RJ",
    ctaLabel: "Ver horários e modalidades",
    ctaPage: "unidades",
    imageUrl: `${import.meta.env.BASE_URL}oficina-da-luta.png`,
  },
  {
    id: "hazaq-open",
    tipo: "evento",
    rotulo: "Evento da equipe",
    titulo: "Hazaq Open",
    descricao: "Data e local ainda não confirmados.",
    dataLabel: "A confirmar",
    ctaLabel: "Conhecer a equipe",
    ctaPage: "unidades",
  },
  {
    id: "aula-experimental",
    tipo: "convite",
    rotulo: "Venha treinar",
    titulo: "Aula experimental",
    descricao:
      "Escolha a unidade e a turma, agende sua primeira aula e venha conhecer o tatame.",
    localLabel: "Campos Elíseos e Jardim Primavera",
    ctaLabel: "Agendar aula experimental",
    ctaPage: "contato",
  },
];