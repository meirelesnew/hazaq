import React from "react";
import { ATHLETE_PHOTOS } from "../data/fotos";
import { useApprovedAthletePhotos } from "../lib/athletePhotos";
import "./PhotoGallery.css";

interface PhotoGalleryProps {
  studentId: string;
}

interface GalleryItem {
  key: string;
  src: string;
  alt: string;
  caption: string;
  /** Link para abrir a foto ampliada (só fotos fixas; fotos enviadas pelo atleta ficam sem link). */
  href?: string;
}

/**
 * Galeria de fotos de campeonato do atleta: fotos fixas do arquivo fotos.ts (curadoria do
 * administrador) mais as fotos enviadas pelo atleta/responsável e aprovadas pela equipe.
 * Não mostra nada se não houver fotos.
 */
export const PhotoGallery: React.FC<PhotoGalleryProps> = ({ studentId }) => {
  const sent = useApprovedAthletePhotos(studentId);

  const fixed: GalleryItem[] = (ATHLETE_PHOTOS[studentId] ?? []).map((photo) => {
    const url = `${import.meta.env.BASE_URL}${photo.file}`;
    return { key: photo.file, src: url, href: url, alt: photo.alt, caption: photo.caption };
  });
  const uploaded: GalleryItem[] = sent.map((photo) => ({
    key: `enviada-${photo.slot}`,
    src: photo.dataUrl,
    alt: photo.caption || "Foto de campeonato",
    caption: photo.caption,
  }));
  const items = [...fixed, ...uploaded];
  if (items.length === 0) return null;

  return (
    <section className="cv__section" aria-labelledby="cv-fotos">
      <h2 id="cv-fotos">Fotos de campeonato</h2>
      <ul className="photo-gallery">
        {items.map((item) => {
          const image = (
            <img
              className="photo-gallery__img"
              src={item.src}
              alt={item.alt}
              loading="lazy"
              decoding="async"
            />
          );
          return (
            <li key={item.key}>
              <figure className="photo-gallery__item">
                {item.href ? (
                  <a
                    className="photo-gallery__link"
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Abrir foto ampliada: ${item.caption || item.alt}`}
                  >
                    {image}
                  </a>
                ) : (
                  <div className="photo-gallery__link">{image}</div>
                )}
                {item.caption && (
                  <figcaption className="photo-gallery__caption">{item.caption}</figcaption>
                )}
              </figure>
            </li>
          );
        })}
      </ul>
    </section>
  );
};
