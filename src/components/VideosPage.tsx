import React, { useState } from "react";
import { useAuth } from "../lib/authContext";
import { trackEvent } from "../lib/analytics";
import { VIDEO_CATEGORIES, categoryLabel, useVideos } from "../lib/videos";
import type { TrainingVideo } from "../lib/videos";
import "./VideosPage.css";

interface VideosPageProps {
  onManage: () => void;
}

const VideoCard: React.FC<{ video: TrainingVideo }> = ({ video }) => {
  const [playing, setPlaying] = useState(false);

  return (
    <li className="videos__card">
      <div className="videos__frame">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1&rel=0`}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : (
          // O YouTube só é carregado depois do toque (nada é enviado ao Google antes disso).
          <button
            type="button"
            className="videos__play"
            aria-label={`Assistir: ${video.title}`}
            onClick={() => {
              setPlaying(true);
              trackEvent("video_play", { video_title: video.title, video_category: video.category });
            }}
          >
            <span className="videos__play-icon" aria-hidden="true">
              ▶
            </span>
            <span className="videos__play-label">Toque para assistir</span>
          </button>
        )}
      </div>
      <div className="videos__info">
        <h3>{video.title}</h3>
        <span className="chip">{categoryLabel(video.category)}</span>
      </div>
    </li>
  );
};

/** Página pública "Vídeos de treino": aulas e técnicas hospedadas no YouTube. */
export const VideosPage: React.FC<VideosPageProps> = ({ onManage }) => {
  const { profile } = useAuth();
  const { videos, loading } = useVideos();
  const [filter, setFilter] = useState("todos");

  const usedCategories = VIDEO_CATEGORIES.filter((category) =>
    videos.some((video) => video.category === category.value)
  );
  const visible = filter === "todos" ? videos : videos.filter((video) => video.category === filter);

  return (
    <section className="container page">
      <header className="page__head">
        <h1>Vídeos de treino</h1>
        <p className="page__lead">Aulas e técnicas da Oficina da Luta + HAZÁQ.</p>
      </header>

      {profile?.role === "admin" && (
        <p>
          <button type="button" className="btn btn--ghost btn--sm" onClick={onManage}>
            Gerenciar vídeos
          </button>
        </p>
      )}

      {usedCategories.length > 1 && (
        <div className="segmented" role="group" aria-label="Filtrar por modalidade">
          {[{ value: "todos", label: "Todos" }, ...usedCategories].map((item) => (
            <button
              key={item.value}
              type="button"
              className={`segmented__item${filter === item.value ? " is-active" : ""}`}
              aria-pressed={filter === item.value}
              onClick={() => setFilter(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <p>Carregando vídeos…</p>
      ) : visible.length === 0 ? (
        <p className="notice">Em breve: aulas e técnicas em vídeo.</p>
      ) : (
        <ul className="videos__grid">
          {visible.map((video) => (
            <VideoCard key={video.id} video={video} />
          ))}
        </ul>
      )}
    </section>
  );
};
