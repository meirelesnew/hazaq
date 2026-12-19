export interface DestaqueEvento {
  id: string;
  tipo: "evento" | "convite";
  rotulo: string;
  titulo: string;
  descricao: string;
  dataLabel?: string;
  localLabel?: string;
  imageUrl?: string;
  /** Slide só com a foto (sem texto nem botão). Se algum item tiver isso, o carrossel mostra apenas esses slides. */
  somenteImagem?: boolean;
  /** "fundo" (padrão): foto atrás do texto. "lado": foto inteira ao lado do texto, sem escurecer os rostos. */
  imageLayout?: "fundo" | "lado";
  /** Descrição da foto para leitores de tela (use com imageLayout "lado"). */
  imageAlt?: string;
  /** "conter" (padrão): mostra a foto inteira, com fundo desfocado. "cobrir": preenche o quadro e recorta. */
  imageFit?: "conter" | "cobrir";
  /** Parte da foto que fica visível ao recortar (CSS object-position), ex.: "50% 40%". */
  imagePosition?: string;
  ctaLabel: string;
  ctaPage: string;
}
