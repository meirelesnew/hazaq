export interface DestaqueEvento {
  id: string;
  tipo: "evento" | "convite";
  rotulo: string;
  titulo: string;
  descricao: string;
  dataLabel?: string;
  localLabel?: string;
  imageUrl?: string;
  ctaLabel: string;
  ctaPage: string;
}
