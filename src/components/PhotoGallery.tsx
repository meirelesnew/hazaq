import React from "react";
import { ATHLETE_PHOTOS } from "../data/fotos";
import "./PhotoGallery.css";

interface PhotoGalleryProps {
  studentId: string;
}

/** Galeria de fotos de campeonato do atleta. Não mostra nada se não houver fotos cadastradas. */
export const PhotoGallery: React.FC<PhotoGalleryProps> = ({ studentId }) => {
  const photos = ATHLETE_PHOTOS[studentId];
  if (!photos || photos.length === 0) return null;

  return (
    <section className="cv__section" aria-labelledby="cv-fotos">
      <h2 id="cv-fotos">Fotos de campeonato</h2>
      <ul className="photo-gallery">
        {photos.map((photo) => {
          const url = `${import.meta.env.BASE_URL}${photo.file}`;
          return (
            <li key={photo.file}>
              <figure className="photo-gallery__item">
                <a
                  className="photo-gallery__link"
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Abrir foto ampliada: ${photo.caption}`}
                >
                  <img
                    className="photo-gallery__img"
                    src={url}
                    alt={photo.alt}
                    loading="lazy"
                    decoding="async"
                  />
                </a>
                <figcaption className="photo-gallery__caption">{photo.caption}</figcaption>
              </figure>
            </li>
          );
        })}
      </ul>
    </section>
  );
};
