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
    id: "equipe-adcc",
    tipo: "evento",
    rotulo: "Nossa equipe",
    titulo: "Juntos dentro e fora do tatame",
    descricao:
      "Oficina da Luta e HAZÁQ reunidas em competição: atitude, vontade e disciplina em cada luta.",
    ctaLabel: "Conheça os atletas",
    ctaPage: "vitrine",
    imageUrl: `${import.meta.env.BASE_URL}carrossel/equipe-adcc.jpg`,
    somenteImagem: true,
    imageLayout: "lado",
    imageAlt:
      "Atletas, professores e familiares da equipe reunidos em frente ao tatame de uma competição de jiu-jitsu, fazendo sinal de positivo",
    imageFit: "conter",
  },
  {
    id: "competicao-adcc",
    tipo: "evento",
    rotulo: "Em competição",
    titulo: "O treino aparece na hora da luta",
    descricao: "Dedicação nos treinos, coragem no tatame. Veja a história de quem treina com a gente.",
    ctaLabel: "Ver atletas",
    ctaPage: "vitrine",
    imageUrl: `${import.meta.env.BASE_URL}carrossel/competicao-adcc.jpg`,
    somenteImagem: true,
    imageLayout: "lado",
    imageAlt: "Atleta de bermuda preta em luta no tatame de uma competição de jiu-jitsu",
    imageFit: "conter",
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