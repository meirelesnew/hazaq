import type { DestaqueEvento } from "../types/destaque";

// Slides de eventos e convites do carrossel da página inicial.
// Para publicar um evento real, edite este arquivo (título, data, local e foto).
// Só inclua informações confirmadas pela equipe.
export const DESTAQUES_EVENTOS: DestaqueEvento[] = [
  {
    id: "oficina-da-luta",
    tipo: "evento",
    rotulo: "Oficina da Luta",
    titulo: "Uma academia, uma família",
    descricao:
      "Conheça a Oficina da Luta, parceira em destaque da HAZÁQ, com treinos na unidade Jardim Primavera.",
    dataLabel: "Jardim Primavera · Duque de Caxias",
    ctaLabel: "Ver horários e modalidades",
    ctaPage: "unidades",
    imageUrl: "/oficina-da-luta.jpg",
  },
  {
    id: "hazaq-open",
    tipo: "evento",
    rotulo: "Evento da equipe",
    titulo: "Hazaq Open",
    descricao:
      "Um dos eventos de destaque da equipe. Data e local ainda não foram confirmados neste site.",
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
      "Escolha a unidade e a turma, infantil, juvenil ou adulta, e venha conhecer o tatame.",
    localLabel: "Campos Elíseos e Jardim Primavera",
    ctaLabel: "Agendar aula experimental",
    ctaPage: "contato",
  },
];
