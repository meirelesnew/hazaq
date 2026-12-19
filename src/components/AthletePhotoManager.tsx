import React, { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import {
  ATHLETE_PHOTO_SLOTS,
  deleteAthletePhoto,
  fetchAllAthletePhotos,
  fileToAthletePhoto,
  saveAthletePhoto,
} from "../lib/athletePhotos";
import type { AthletePhoto, AthletePhotoStatus } from "../lib/athletePhotos";
import { GALLERY_CONSENT_ADULT, GALLERY_CONSENT_GUARDIAN } from "../lib/consent";
import type { StudentProfile } from "../types/aluno";
import "./AthletePhotoManager.css";

const STATUS_TEXT: Record<AthletePhotoStatus, string> = {
  pendente: "Aguardando aprovação",
  aprovada: "Publicada",
  oculta: "Oculta pela equipe",
};

interface SlotProps {
  slot: number;
  photo: AthletePhoto | undefined;
  busy: boolean;
  canUpload: boolean;
  onPick: (file: File) => void;
  onSaveCaption: (caption: string) => void;
  onRemove: () => void;
}

const Slot: React.FC<SlotProps> = ({
  slot,
  photo,
  busy,
  canUpload,
  onPick,
  onSaveCaption,
  onRemove,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [caption, setCaption] = useState(photo?.caption ?? "");
  const [confirming, setConfirming] = useState(false);

  const handleFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) onPick(file);
  };

  return (
    <div className="athlete-photos__slot">
      {photo ? (
        <img
          className="athlete-photos__preview"
          src={photo.dataUrl}
          alt={photo.caption || `Foto ${slot}`}
        />
      ) : (
        <div className="athlete-photos__preview">Vazio</div>
      )}
      {photo && <span className="chip">{STATUS_TEXT[photo.status]}</span>}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="athlete-photos__file"
        onChange={handleFile}
        disabled={busy || !canUpload}
        aria-label={`Escolher imagem para a foto ${slot}`}
      />

      {photo && (
        <div className="field">
          <label htmlFor={`caption-${slot}`}>Legenda</label>
          <input
            id={`caption-${slot}`}
            type="text"
            maxLength={120}
            value={caption}
            onChange={(event) => setCaption(event.target.value)}
            placeholder="Ex.: Ouro no campeonato, 2026"
          />
        </div>
      )}

      <div className="athlete-photos__actions">
        <button
          type="button"
          className="btn btn--primary btn--sm"
          disabled={busy || !canUpload}
          onClick={() => inputRef.current?.click()}
        >
          {photo ? "Trocar foto" : "Adicionar foto"}
        </button>
        {photo && (
          <>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              disabled={busy || !canUpload || caption.trim() === photo.caption}
              onClick={() => onSaveCaption(caption)}
            >
              Salvar legenda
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

interface AthletePhotoManagerProps {
  student: StudentProfile;
  uid: string;
}

/** Área do atleta/responsável: até 4 fotos de campeonato, publicadas só depois da aprovação. */
export const AthletePhotoManager: React.FC<AthletePhotoManagerProps> = ({ student, uid }) => {
  const [photos, setPhotos] = useState<AthletePhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [consent, setConsent] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetchAllAthletePhotos(student.id)
      .then((list) => {
        if (cancelled) return;
        setPhotos(list);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setError("Não foi possível carregar as fotos agora.");
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [student.id]);

  const run = async (action: () => Promise<void>, success: string) => {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await action();
      setPhotos(await fetchAllAthletePhotos(student.id));
      setMessage(success);
    } catch (err) {
      setError(
        err instanceof Error && !/permission|insufficient/i.test(err.message)
          ? err.message
          : "Não foi possível salvar. Tente de novo em instantes."
      );
    } finally {
      setBusy(false);
    }
  };

  const slots = Array.from({ length: ATHLETE_PHOTO_SLOTS }, (_, index) => index + 1);
  const bySlot = new Map(photos.map((photo) => [photo.slot, photo]));

  return (
    <div className="athlete-photos">
      <h3>Fotos de campeonato</h3>
      <p className="page__lead">
        Envie até {ATHLETE_PHOTO_SLOTS} fotos. Elas só aparecem no perfil depois que o professor
        aprovar. Prefira fotos só do atleta, sem dados pessoais (escola, endereço) e sem outras
        crianças sem autorização dos responsáveis.
      </p>

      <label className="lgpd-consent-label">
        <input
          type="checkbox"
          checked={consent}
          onChange={(event) => setConsent(event.target.checked)}
        />
        <span>{student.isMinor ? GALLERY_CONSENT_GUARDIAN : GALLERY_CONSENT_ADULT}</span>
      </label>

      {message && <p className="notice notice--ok">{message}</p>}
      {error && (
        <p className="notice" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p>Carregando fotos…</p>
      ) : (
        <div className="athlete-photos__grid">
          {slots.map((slot) => {
            const photo = bySlot.get(slot);
            return (
              <Slot
                key={`${slot}-${photo?.dataUrl.length ?? 0}-${photo?.caption ?? ""}-${photo?.status ?? ""}`}
                slot={slot}
                photo={photo}
                busy={busy}
                canUpload={consent}
                onPick={(file) =>
                  void run(async () => {
                    const dataUrl = await fileToAthletePhoto(file);
                    await saveAthletePhoto(student.id, slot, dataUrl, photo?.caption ?? "", uid);
                  }, "Foto enviada. Ela aparece no perfil depois da aprovação do professor.")
                }
                onSaveCaption={(caption) =>
                  photo
                    ? void run(
                        () => saveAthletePhoto(student.id, slot, photo.dataUrl, caption, uid),
                        "Legenda salva. A foto volta para a aprovação do professor."
                      )
                    : undefined
                }
                onRemove={() => void run(() => deleteAthletePhoto(student.id, slot), "Foto removida.")}
              />
            );
          })}
        </div>
      )}
      {!consent && <p className="notice">Marque a autorização acima para enviar ou trocar fotos.</p>}
    </div>
  );
};
