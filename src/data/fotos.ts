/**
 * Galeria de fotos dos atletas (curadoria do administrador).
 *
 * Como adicionar uma foto:
 * 1. Coloque o arquivo em public/fotos/<nome-do-atleta>/ (JPG, até 1200 px de largura, ~200 KB).
 * 2. Copie o ID do atleta da URL do perfil: .../#/atleta/<ID>
 * 3. Acrescente uma linha abaixo, na lista desse ID.
 *
 * Só inclua fotos com autorização de imagem do responsável (menores) ou do próprio atleta (adultos).
 */
export interface AthletePhoto {
  /** Caminho do arquivo dentro de public/. */
  file: string;
  /** Descrição para leitores de tela. */
  alt: string;
  /** Legenda visível sob a foto. */
  caption: string;
}

export const ATHLETE_PHOTOS: Record<string, AthletePhoto[]> = {
  // Maria Fernanda
  tjJHBC4AC3eTRkWjA6Tg: [
    {
      file: "fotos/maria-fernanda/vitoria.jpg",
      alt: "Atleta de kimono azul sorrindo, com o braço levantado pelo árbitro ao final da luta",
      caption: "Braço levantado: vitória em campeonato",
    },
    {
      file: "fotos/maria-fernanda/luta.jpg",
      alt: "Atleta de kimono azul concentrada durante uma luta no tatame",
      caption: "Concentração durante a luta",
    },
  ],
};
