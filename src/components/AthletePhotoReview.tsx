import React, { useEffect, useState } from "react";
import {
  clearPhotosPending,
  deleteAthletePhoto,
  fetchAllAthletePhotos,
  reviewAthletePhoto,
} from "../lib/athletePhotos";
import type { AthletePhoto, AthletePhotoStatus } from "../lib/athletePhotos";
import "./AthletePhotoManager.css";

const STATUS_TEXT: Record<AthletePhotoStatus, string> = {
  pendente: "Aguardando aprovação",
  aprovada: "Publicada",
  oculta: "Oculta",
};

interface AthletePhotoReviewProps {
  studentId: string;
  /** Chamado depois de qualquer alteração (para atualizar o aviso na lista). */
  onChanged: () => void;
}

/** Painel do professor/ADM: aprova, oculta ou remove as fotos de campeonato enviadas. */
export const AthletePhotoReview: React.FC<AthletePhotoReviewProps> = ({ studentId, onChanged }) => {
  const [photos, setPhotos] = useState<AthletePhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetchAllAthletePhotos(studentId)
      .then((list) => {
        if (cancelled) return;
        setPhotos(list);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setError("Não foi possível carregar as fotos.");
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [studentId]);

  const apply = async (slot: number, change: AthletePhotoStatus | "remover") => {
    setBusy(true);
    setError("");
    try {
      const othersPending = photos.some((photo) => photo.slot !== slot && photo.status === "pendente");
      if (change === "remover") {
        await deleteAthletePhoto(studentId, slot);
        if (!othersPending) await clearPhotosPending(studentId);
      } else {
        await reviewAthletePhoto(studentId, slot, change, change !== "pendente" && !othersPending);
      }
      setPhotos(await fetchAllAthletePhotos(studentId));
      onChanged();
    } catch {
      setError("Não foi possível salvar a alteração. Confira se as regras novas foram publicadas.");
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <p>Carregando fotos…</p>;
  if (photos.length === 0 && !error) return null;

  return (
    <div className="athlete-photos">
      <h3>Fotos de campeonato enviadas</h3>
      <p className="page__lead">
        Confira se a foto é adequada (sem dados pessoais, sem crianças sem autorização) antes de
        aprovar. A foto só aparece no site se o perfil também estiver aprovado.
      </p>
      {error && (
        <p className="notice" role="alert">
          {error}
        </p>
      )}
      <div className="athlete-photos__grid">
        {photos.map((photo) => (
          <div key={photo.slot} className="athlete-photos__slot">
            <img
              className="athlete-photos__preview"
              src={photo.dataUrl}
              alt={photo.caption || `Foto ${photo.slot}`}
            />
            <span className="chip">{STATUS_TEXT[photo.status]}</span>
            {photo.caption && <p>{photo.caption}</p>}
            <div className="athlete-photos__actions">
              {photo.status !== "aprovada" && (
                <button
                  type="button"
                  className="btn btn--primary btn--sm"
                  disabled={busy}
                  onClick={() => void apply(photo.slot, "aprovada")}
                >
                  Aprovar
                </button>
              )}
              {photo.status !== "oculta" && (
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  disabled={busy}
                  onClick={() => void apply(photo.slot, "oculta")}
                >
                  Ocultar
                </button>
              )}
              <button
                type="button"
                className="link-btn"
                disabled={busy}
                onClick={() => void apply(photo.slot, "remover")}
              >
                Remover
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
