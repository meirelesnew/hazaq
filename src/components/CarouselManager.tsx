import React, { useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { useAuth } from "../lib/authContext";
import {
  CAROUSEL_SLOTS,
  deleteCarouselPhoto,
  fetchCarouselPhotos,
  fileToCarouselPhoto,
  moveCarouselPhoto,
  saveCarouselPhoto,
  setCarouselCache,
} from "../lib/carousel";
import type { CarouselPhoto } from "../lib/carousel";
import "./CarouselManager.css";

interface SlotCardProps {
  slot: number;
  photo: CarouselPhoto | undefined;
  busy: boolean;
  canMoveUp: boolean;
  canMoveDown: boolean;
  onPick: (file: File) => void;
  onSaveAlt: (alt: string) => void;
  onMove: (direction: -1 | 1) => void;
  onRemove: () => void;
}

const SlotCard: React.FC<SlotCardProps> = ({
  slot,
  photo,
  busy,
  canMoveUp,
  canMoveDown,
  onPick,
  onSaveAlt,
  onMove,
  onRemove,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [alt, setAlt] = useState(photo?.alt ?? "");
  const [confirming, setConfirming] = useState(false);

  const handleFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) onPick(file);
  };

  return (
    <div className="carousel-admin__slot">
      <h3>Foto {slot}</h3>
      {photo ? (
        <img className="carousel-admin__preview" src={photo.dataUrl} alt={photo.alt || `Foto ${slot}`} />
      ) : (
        <div className="carousel-admin__preview">Vazio</div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="carousel-admin__file"
        onChange={handleFile}
        disabled={busy}
        aria-label={`Escolher imagem para a foto ${slot}`}
      />

      {photo && (
        <div className="field">
          <label htmlFor={`alt-${slot}`}>Descrição da foto (para quem usa leitor de tela)</label>
          <input
            id={`alt-${slot}`}
            type="text"
            maxLength={200}
            value={alt}
            onChange={(event) => setAlt(event.target.value)}
            placeholder="Ex.: Equipe reunida após o campeonato"
          />
        </div>
      )}

      <div className="carousel-admin__actions">
        <button
          type="button"
          className="btn btn--primary btn--sm"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
        >
          {photo ? "Trocar foto" : "Adicionar foto"}
        </button>
        {photo && (
          <>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              disabled={busy || alt.trim() === photo.alt}
              onClick={() => onSaveAlt(alt)}
            >
              Salvar descrição
            </button>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              disabled={busy || !canMoveUp}
              onClick={() => onMove(-1)}
              aria-label={`Mover a foto ${slot} para antes`}
            >
              ← Antes
            </button>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              disabled={busy || !canMoveDown}
              onClick={() => onMove(1)}
              aria-label={`Mover a foto ${slot} para depois`}
            >
              Depois →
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
              <button
                type="button"
                className="link-btn"
                disabled={busy}
                onClick={() => setConfirming(true)}
              >
                Remover
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export const CarouselManager: React.FC = () => {
  const { ready, user, profile, signInWithGoogle } = useAuth();
  const isAdmin = profile?.role === "admin";
  const uid = user?.uid ?? "";

  const [photos, setPhotos] = useState<CarouselPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;
    fetchCarouselPhotos()
      .then((list) => {
        if (cancelled) return;
        setPhotos(list);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setError("Não foi possível carregar as fotos. Confira a conexão e as regras do Firestore.");
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isAdmin]);

  const bySlot = useMemo(() => new Map(photos.map((photo) => [photo.slot, photo])), [photos]);

  const run = async (action: () => Promise<void>, success: string) => {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await action();
      const list = await fetchCarouselPhotos();
      setPhotos(list);
      setCarouselCache(list);
      setMessage(success);
    } catch (err) {
      setError(
        err instanceof Error && !/permission|insufficient/i.test(err.message)
          ? err.message
          : "O Firebase recusou a alteração. Confira se as regras novas foram publicadas e se você é administrador."
      );
    } finally {
      setBusy(false);
    }
  };

  const slots = Array.from({ length: CAROUSEL_SLOTS }, (_, index) => index + 1);

  if (!ready) {
    return (
      <section className="container page">
        <h1>Fotos do carrossel</h1>
        <p>Carregando…</p>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="container page">
        <h1>Fotos do carrossel</h1>
        <p className="notice">Entre com o Google para gerenciar as fotos.</p>
        <button type="button" className="btn btn--primary" onClick={() => void signInWithGoogle()}>
          Entrar com Google
        </button>
      </section>
    );
  }

  if (!isAdmin) {
    return (
      <section className="container page">
        <h1>Fotos do carrossel</h1>
        <p className="notice">Só o administrador pode alterar as fotos do carrossel.</p>
      </section>
    );
  }

  return (
    <section className="container page">
      <h1>Fotos do carrossel</h1>
      <p className="page__lead">
        Estas fotos aparecem no carrossel da página inicial, na ordem abaixo. Se não houver nenhuma
        foto cadastrada, o site mostra as fotos padrão.
      </p>
      <p className="notice">
        Prefira fotos <strong>horizontais</strong>. Publique só fotos com autorização de imagem de
        quem aparece (para crianças, do responsável). As fotos são reduzidas automaticamente.
      </p>

      {message && <p className="notice notice--ok">{message}</p>}
      {error && (
        <p className="notice" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p>Carregando fotos…</p>
      ) : (
        <div className="carousel-admin__grid">
          {slots.map((slot) => {
            const photo = bySlot.get(slot);
            return (
              <SlotCard
                key={`${slot}-${photo?.dataUrl.length ?? 0}-${photo?.alt ?? ""}`}
                slot={slot}
                photo={photo}
                busy={busy}
                canMoveUp={slot > 1}
                canMoveDown={slot < CAROUSEL_SLOTS}
                onPick={(file) =>
                  void run(async () => {
                    const dataUrl = await fileToCarouselPhoto(file);
                    await saveCarouselPhoto(slot, dataUrl, photo?.alt ?? "", uid);
                  }, `Foto ${slot} salva.`)
                }
                onSaveAlt={(alt) =>
                  photo
                    ? void run(
                        () => saveCarouselPhoto(slot, photo.dataUrl, alt, uid),
                        "Descrição salva."
                      )
                    : undefined
                }
                onMove={(direction) =>
                  photo
                    ? void run(
                        () => moveCarouselPhoto(photo, slot + direction, bySlot.get(slot + direction), uid),
                        "Ordem atualizada."
                      )
                    : undefined
                }
                onRemove={() => void run(() => deleteCarouselPhoto(slot), `Foto ${slot} removida.`)}
              />
            );
          })}
        </div>
      )}
    </section>
  );
};
