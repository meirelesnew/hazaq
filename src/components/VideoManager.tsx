import React, { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useAuth } from "../lib/authContext";
import {
  VIDEO_CATEGORIES,
  addVideo,
  categoryLabel,
  deleteVideo,
  extractYoutubeId,
  fetchVideos,
  setVideosCache,
  swapVideos,
  updateVideo,
} from "../lib/videos";
import type { TrainingVideo, VideoCategory } from "../lib/videos";
import "./VideoManager.css";

interface ItemProps {
  video: TrainingVideo;
  busy: boolean;
  canMoveUp: boolean;
  canMoveDown: boolean;
  onMove: (direction: -1 | 1) => void;
  onSave: (title: string, category: VideoCategory) => void;
  onRemove: () => void;
}

const Item: React.FC<ItemProps> = ({ video, busy, canMoveUp, canMoveDown, onMove, onSave, onRemove }) => {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(video.title);
  const [category, setCategory] = useState<VideoCategory>(video.category);
  const [confirming, setConfirming] = useState(false);

  return (
    <li className="video-admin__item">
      {editing ? (
        <>
          <div className="field">
            <label htmlFor={`t-${video.id}`}>Título</label>
            <input
              id={`t-${video.id}`}
              type="text"
              maxLength={100}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor={`c-${video.id}`}>Modalidade</label>
            <select
              id={`c-${video.id}`}
              value={category}
              onChange={(event) => setCategory(event.target.value as VideoCategory)}
            >
              {VIDEO_CATEGORIES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
          <div className="video-admin__actions">
            <button
              type="button"
              className="btn btn--primary btn--sm"
              disabled={busy || title.trim() === ""}
              onClick={() => {
                setEditing(false);
                onSave(title, category);
              }}
            >
              Salvar
            </button>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setEditing(false)}>
              Cancelar
            </button>
          </div>
        </>
      ) : (
        <>
          <strong>{video.title}</strong>
          <div>
            <span className="chip">{categoryLabel(video.category)}</span>{" "}
            <a
              href={`https://www.youtube.com/watch?v=${video.youtubeId}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Abrir no YouTube
            </a>
          </div>
          <div className="video-admin__actions">
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              disabled={busy || !canMoveUp}
              onClick={() => onMove(-1)}
              aria-label={`Subir: ${video.title}`}
            >
              ↑ Subir
            </button>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              disabled={busy || !canMoveDown}
              onClick={() => onMove(1)}
              aria-label={`Descer: ${video.title}`}
            >
              ↓ Descer
            </button>
            <button type="button" className="btn btn--ghost btn--sm" disabled={busy} onClick={() => setEditing(true)}>
              Editar
            </button>
            {confirming ? (
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                disabled={busy}
                onClick={() => {
                  setConfirming(false);
                  onRemove();
                }}
              >
                Confirmar remoção
              </button>
            ) : (
              <button type="button" className="link-btn" disabled={busy} onClick={() => setConfirming(true)}>
                Remover
              </button>
            )}
          </div>
        </>
      )}
    </li>
  );
};

/** Área do administrador: cola o link do YouTube, escolhe a modalidade e organiza a lista. */
export const VideoManager: React.FC = () => {
  const { ready, user, profile, signInWithGoogle } = useAuth();
  const isAdmin = profile?.role === "admin";
  const uid = user?.uid ?? "";

  const [videos, setVideos] = useState<TrainingVideo[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [link, setLink] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<VideoCategory>("jiu-jitsu");

  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;
    fetchVideos()
      .then((list) => {
        if (cancelled) return;
        setVideos(list);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setError("Não foi possível carregar os vídeos. Confira a conexão e as regras do Firestore.");
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isAdmin]);

  const run = async (action: () => Promise<void>, success: string): Promise<boolean> => {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await action();
      const list = await fetchVideos();
      setVideos(list);
      setVideosCache(list);
      setMessage(success);
      return true;
    } catch (err) {
      setError(
        err instanceof Error && !/permission|insufficient/i.test(err.message)
          ? err.message
          : "O Firebase recusou a alteração. Confira se as regras novas foram publicadas e se você é administrador."
      );
      return false;
    } finally {
      setBusy(false);
    }
  };

  const handleAdd = async (event: FormEvent) => {
    event.preventDefault();
    const youtubeId = extractYoutubeId(link);
    if (!youtubeId) {
      setError("Link inválido. Cole o endereço do vídeo do YouTube (youtube.com/watch?v=... ou youtu.be/...).");
      setMessage("");
      return;
    }
    if (title.trim() === "") {
      setError("Escreva um título para o vídeo.");
      setMessage("");
      return;
    }
    const nextOrder = videos.reduce((max, video) => Math.max(max, video.order), 0) + 1;
    const ok = await run(
      () => addVideo({ title, youtubeId, category }, nextOrder, uid),
      "Vídeo adicionado."
    );
    if (ok) {
      setLink("");
      setTitle("");
    }
  };

  if (!ready) {
    return (
      <section className="container page">
        <h1>Vídeos de treino</h1>
        <p>Carregando…</p>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="container page">
        <h1>Vídeos de treino</h1>
        <p className="notice">Entre com o Google para gerenciar os vídeos.</p>
        <button type="button" className="btn btn--primary" onClick={() => void signInWithGoogle()}>
          Entrar com Google
        </button>
      </section>
    );
  }

  if (!isAdmin) {
    return (
      <section className="container page">
        <h1>Vídeos de treino</h1>
        <p className="notice">Só o administrador pode alterar os vídeos.</p>
      </section>
    );
  }

  return (
    <section className="container page">
      <h1>Gerenciar vídeos</h1>
      <p className="page__lead">
        Envie o vídeo para o YouTube e cole o link aqui. Para vídeos com crianças, envie como{" "}
        <strong>"Não listado"</strong> e só com a autorização dos responsáveis.
      </p>

      <form className="video-admin__form" onSubmit={(event) => void handleAdd(event)}>
        <div className="field">
          <label htmlFor="video-link">Link do YouTube</label>
          <input
            id="video-link"
            type="url"
            inputMode="url"
            value={link}
            onChange={(event) => setLink(event.target.value)}
            placeholder="https://youtu.be/..."
            required
          />
        </div>
        <div className="field">
          <label htmlFor="video-title">Título</label>
          <input
            id="video-title"
            type="text"
            maxLength={100}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Ex.: Raspagem de guarda aberta"
            required
          />
        </div>
        <div className="field">
          <label htmlFor="video-category">Modalidade</label>
          <select
            id="video-category"
            value={category}
            onChange={(event) => setCategory(event.target.value as VideoCategory)}
          >
            {VIDEO_CATEGORIES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className="btn btn--primary" disabled={busy}>
          Adicionar vídeo
        </button>
      </form>

      {message && <p className="notice notice--ok">{message}</p>}
      {error && (
        <p className="notice" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p>Carregando vídeos…</p>
      ) : videos.length === 0 ? (
        <p className="notice">Nenhum vídeo ainda. Adicione o primeiro acima.</p>
      ) : (
        <ul className="video-admin__list">
          {videos.map((video, index) => (
            <Item
              key={`${video.id}-${video.title}-${video.category}`}
              video={video}
              busy={busy}
              canMoveUp={index > 0}
              canMoveDown={index < videos.length - 1}
              onMove={(direction) => {
                const other = videos[index + direction];
                if (other) void run(() => swapVideos(video, other, uid), "Ordem atualizada.");
              }}
              onSave={(newTitle, newCategory) =>
                void run(
                  () => updateVideo({ ...video, title: newTitle, category: newCategory }, uid),
                  "Vídeo atualizado."
                )
              }
              onRemove={() => void run(() => deleteVideo(video.id), "Vídeo removido.")}
            />
          ))}
        </ul>
      )}
    </section>
  );
};
