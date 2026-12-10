import type { DestaqueEvento } from "../types/destaque";
export const DESTAQUES_EVENTOS: DestaqueEvento[] = [
  { id: "oficina-da-luta", tipo: "evento", rotulo: "Oficina da Luta", titulo: "Uma academia, uma família", descricao: "Conheça a Oficina da Luta, parceira em destaque da HAZÁQ, com treinos na unidade Jardim Primavera.", dataLabel: "Jardim Primavera · Duque de Caxias", ctaLabel: "Ver horários e modalidades", ctaPage: "unidades", imageUrl: "/oficina-da-luta.png" },
  { id: "hazaq-open", tipo: "evento", rotulo: "Evento da equipe", titulo: "Hazaq Open", descricao: "Data e local ainda não confirmados.", dataLabel: "A confirmar", ctaLabel: "Conhecer a equipe", ctaPage: "unidades" },
  { id: "aula-experimental", tipo: "convite", rotulo: "Venha treinar", titulo: "Aula experimental", descricao: "Escolha a unidade e a turma e venha conhecer o tatame.", localLabel: "Campos Elíseos e Jardim Primavera", ctaLabel: "Agendar aula experimental", ctaPage: "contato" },
];
