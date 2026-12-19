import React, { useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { PHOTO_CONSENT_ADULT, PHOTO_CONSENT_GUARDIAN } from "../lib/consent";
import "./PhotoPicker.css";

/** Lado da foto final em pixels (quadrada). Pequena de propósito: carrega rápido no celular. */
const PHOTO_SIZE = 240;
/** Limite de caracteres do data URL (as regras do Firestore aceitam até 60 mil). */
const MAX_DATA_URL_CHARS = 50000;
const MAX_ORIGINAL_BYTES = 15 * 1024 * 1024;

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Não foi possível abrir essa imagem."));
    image.src = url;
  });
}

/** Recorta o centro (um pouco para cima, onde fica o rosto), reduz e converte para JPEG. */
async function fileToProfilePhoto(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Escolha um arquivo de imagem (JPG, PNG ou WebP).");
  }
  if (file.size > MAX_ORIGINAL_BYTES) {
    throw new Error("A imagem é grande demais. Escolha uma de até 15 MB.");
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await loadImage(objectUrl);
    const side = Math.min(image.naturalWidth, image.naturalHeight);
    if (side < 80) throw new Error("A imagem é pequena demais. Escolha uma maior.");

    const sx = (image.naturalWidth - side) / 2;
    const sy = (image.naturalHeight - side) * 0.2;

    const canvas = document.createElement("canvas");
    canvas.width = PHOTO_SIZE;
    canvas.height = PHOTO_SIZE;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Seu navegador não conseguiu preparar a foto.");

    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, PHOTO_SIZE, PHOTO_SIZE);
    context.drawImage(image, sx, sy, side, side, 0, 0, PHOTO_SIZE, PHOTO_SIZE);

    // O canvas descarta os metadados da foto (inclusive a localização).
    for (let quality = 0.82; quality >= 0.42; quality -= 0.1) {
      const dataUrl = canvas.toDataURL("image/jpeg", quality);
      if (dataUrl.length <= MAX_DATA_URL_CHARS) return dataUrl;
    }
    throw new Error("Não foi possível reduzir essa foto. Tente outra.");
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

interface PhotoPickerProps {
  photoDataUrl: string;
  photoConsent: boolean;
  isMinor: boolean;
  disabled?: boolean;
  onPhotoChange: (photoDataUrl: string) => void;
  onConsentChange: (accepted: boolean) => void;
}

export const PhotoPicker: React.FC<PhotoPickerProps> = ({
  photoDataUrl,
  photoConsent,
  isMinor,
  disabled = false,
  onPhotoChange,
  onConsentChange,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [working, setWorking] = useState(false);

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = ""; // permite escolher o mesmo arquivo de novo
    if (!file) return;
    setError("");
    setWorking(true);
    try {
      onPhotoChange(await fileToProfilePhoto(file));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível usar essa foto.");
    } finally {
      setWorking(false);
    }
  };

  return (
    <div className="photo-picker">
      <div className="photo-picker__row">
        {photoDataUrl ? (
          <img className="photo-picker__preview" src={photoDataUrl} alt="Prévia da foto de perfil" />
        ) : (
          <div className="photo-picker__preview photo-picker__preview--empty" aria-hidden="true">
            Iniciais
          </div>
        )}

        <div className="photo-picker__actions">
          <p className="photo-picker__hint">
            Sem foto, o perfil mostra as iniciais do nome. A foto é recortada em quadrado e
            reduzida automaticamente. Escolha uma foto só do atleta, de rosto, sem outras pessoas.
          </p>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="photo-picker__input"
            onChange={(event) => void handleFile(event)}
            disabled={disabled || working}
            aria-label="Escolher foto de perfil"
          />
          <div className="form__actions">
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              disabled={disabled || working}
              onClick={() => inputRef.current?.click()}
            >
              {working ? "Preparando…" : photoDataUrl ? "Trocar foto" : "Escolher foto"}
            </button>
            {photoDataUrl && (
              <button
                type="button"
                className="link-btn"
                disabled={disabled || working}
                onClick={() => onPhotoChange("")}
              >
                Remover foto
              </button>
            )}
          </div>
        </div>
      </div>

      {error && (
        <p className="notice" role="alert">
          {error}
        </p>
      )}

      {photoDataUrl && (
        <div className="lgpd-consent-box">
          <label className="lgpd-consent-label">
            <input
              type="checkbox"
              checked={photoConsent}
              onChange={(event) => onConsentChange(event.target.checked)}
            />
            <span>{isMinor ? PHOTO_CONSENT_GUARDIAN : PHOTO_CONSENT_ADULT}</span>
          </label>
        </div>
      )}
    </div>
  );
};
