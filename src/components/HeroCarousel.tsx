import "./HeroSlideSplit.css";
import React, { useEffect, useMemo, useRef, useState } from "react";
import type { StudentProfile } from "../types/aluno";
import type { DestaqueEvento } from "../types/destaque";
import { Avatar } from "./Avatar";
import { trainingLabel } from "../lib/training";
import { beltShort } from "../lib/belts";
import logoUrl from "../assets/logo.webp";

type Slide =
  | { kind: "evento"; id: string; data: DestaqueEvento }
  | { kind: "atleta"; id: string; data: StudentProfile };

interface HeroCarouselProps {
  eventos: DestaqueEvento[];
  atletas: StudentProfile[];
  onNavigate: (page: string) => void;
  onSelectStudent: (studentId: string) => void;
}

const AUTOPLAY_MS = 7000;
const SWIPE_MIN_PX = 48;
const MAX_ATLETAS = 3;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

const Icon: React.FC<{ d: string; filled?: boolean }> = ({ d, filled = false }) => (
  <svg
    viewBox="0 0 24 24"
    width="20"
    height="20"
    aria-hidden="true"
    focusable="false"
    fill={filled ? "currentColor" : "none"}
    stroke={filled ? "none" : "currentColor"}
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d={d} />
  </svg>
);

export const HeroCarousel: React.FC<HeroCarouselProps> = ({
  eventos,
  atletas,
  onNavigate,
  onSelectStudent,
}) => {
  const slides = useMemo<Slide[]>(() => {
    // Se houver itens "somenteImagem", o carrossel mostra só as fotos (sem texto, atletas ou botões).
    const somenteFotos = eventos.filter((item) => item.somenteImagem && item.imageUrl);
    return somenteFotos.length > 0
      ? somenteFotos.map((data): Slide => ({ kind: "evento", id: data.id, data }))
      : [
          ...eventos
            .filter((item) => item.tipo === "evento")
            .map((data): Slide => ({ kind: "evento", id: data.id, data })),
          ...atletas
            .slice(0, MAX_ATLETAS)
            .map((data): Slide => ({ kind: "atleta", id: data.id, data })),
          ...eventos
            .filter((item) => item.tipo === "convite")
            .map((data): Slide => ({ kind: "evento", id: data.id, data })),
        ];
  }, [eventos, atletas]);

  const count = slides.length;
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(() => !prefersReducedMotion());
  const [paused, setPaused] = useState(false);
  const swipeStartX = useRef<number | null>(null);

  const current = count > 0 ? index % count : 0;
  const goTo = (target: number) => setIndex(((target % count) + count) % count);

  useEffect(() => {
    if (!playing || paused || count < 2) return;
    const timer = window.setInterval(
      () => setIndex((value) => (value + 1) % count),
      AUTOPLAY_MS
    );
    return () => window.clearInterval(timer);
  }, [playing, paused, count]);

  if (count === 0) return null;

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === "ArrowRight") goTo(current + 1);
    if (event.key === "ArrowLeft") goTo(current - 1);
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLElement>) => {
    swipeStartX.current = event.pointerType === "touch" ? event.clientX : null;
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLElement>) => {
    if (swipeStartX.current === null) return;
    const delta = event.clientX - swipeStartX.current;
    swipeStartX.current = null;
    if (Math.abs(delta) >= SWIPE_MIN_PX) goTo(current + (delta < 0 ? 1 : -1));
  };

  return (
    <section
      className="carousel"
      aria-roledescription="carousel"
      aria-label="Fotos da equipe"
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
    >
      <div
        className="carousel__viewport"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          swipeStartX.current = null;
        }}
      >
        <div
          className="carousel__track"
          style={{ transform: `translateX(-${current * 100}%)` }}
          aria-live={playing && !paused ? "off" : "polite"}
        >
          {slides.map((slide, position) => {
            const isCurrent = position === current;

            if (slide.kind === "atleta") {
              const athlete = slide.data;
              return (
                <div
                  key={slide.id}
                  className="slide slide--atleta"
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${position + 1} de ${count}`}
                  inert={!isCurrent}
                >
                  <div className="slide__body">
                    <p className="slide__tag slide__tag--ink">Atleta em destaque</p>
                    <h3 className="slide__title">{athlete.displayNameOrNickname}</h3>
                    <p className="slide__text">
                      {athlete.achievementsSummary[0] ?? athlete.initialGoal}
                    </p>
                    <dl className="slide__facts">
                      <div>
                        <dt>Unidade</dt>
                        <dd>{athlete.unitName}</dd>
                      </div>
                      {athlete.belt && (
                        <div>
                          <dt>Faixa</dt>
                          <dd>{beltShort(athlete.belt, athlete.stripes)}</dd>
                        </div>
                      )}
                      <div>
                        <dt>Tempo de treino</dt>
                        <dd>{trainingLabel(athlete)}</dd>
                      </div>
                    </dl>
                    <button
                      type="button"
                      className="btn btn--primary"
                      onClick={() => onSelectStudent(athlete.id)}
                    >
                      Ler a história completa
                    </button>
                  </div>
                  <div className="slide__portrait">
                    <div className="disc disc--yellow">
                      <Avatar student={athlete} size="xl" />
                    </div>
                  </div>
                </div>
              );
            }

            const item = slide.data;
            if (item.somenteImagem && item.imageUrl) {
              return (
                <div
                  key={slide.id}
                  className="slide slide--foto"
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${position + 1} de ${count}`}
                  inert={!isCurrent}
                >
                  <figure
                    className={`slide__photo${item.imageFit === "cobrir" ? " slide__photo--cover" : ""}`}
                    style={{ "--photo": `url("${item.imageUrl}")` } as React.CSSProperties}
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.imageAlt ?? ""}
                      loading={position === 0 ? "eager" : "lazy"}
                      decoding="async"
                      style={item.imagePosition ? { objectPosition: item.imagePosition } : undefined}
                    />
                  </figure>
                </div>
              );
            }

            const isSplit = Boolean(item.imageUrl) && item.imageLayout === "lado";
            const backgroundStyle = item.imageUrl && !isSplit
              ? {
                  backgroundImage: `linear-gradient(90deg, rgba(0,0,0,0.85), rgba(0,0,0,0.25)), url(${item.imageUrl})`,
                }
              : undefined;

            return (
              <div
                key={slide.id}
                className={`slide slide--${item.tipo}${item.imageUrl ? " slide--photo" : ""}${isSplit ? " slide--split" : ""}`}
                style={backgroundStyle}
                role="group"
                aria-roledescription="slide"
                aria-label={`${position + 1} de ${count}`}
                inert={!isCurrent}
              >
                <div className="slide__body">
                  <p className={`slide__tag slide__tag--${item.tipo === "convite" ? "yellow" : "red"}`}>
                    {item.rotulo}
                  </p>
                  <h3 className="slide__title">{item.titulo}</h3>
                  <p className="slide__text">{item.descricao}</p>
                  {(item.dataLabel || item.localLabel) && (
                    <dl className="slide__facts">
                      {item.dataLabel && (
                        <div>
                          <dt>Quando</dt>
                          <dd>{item.dataLabel}</dd>
                        </div>
                      )}
                      {item.localLabel && (
                        <div>
                          <dt>Onde</dt>
                          <dd>{item.localLabel}</dd>
                        </div>
                      )}
                    </dl>
                  )}
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={() => onNavigate(item.ctaPage)}
                  >
                    {item.ctaLabel}
                  </button>
                </div>
                {isSplit && item.imageUrl && (
                  <figure
                    className={`slide__photo${item.imageFit === "cobrir" ? " slide__photo--cover" : ""}`}
                    style={{ "--photo": `url("${item.imageUrl}")` } as React.CSSProperties}
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.imageAlt ?? ""}
                      loading="lazy"
                      decoding="async"
                      style={item.imagePosition ? { objectPosition: item.imagePosition } : undefined}
                    />
                  </figure>
                )}
                {!item.imageUrl && (
                  <div className="slide__portrait">
                    <div className={`disc ${item.tipo === "convite" ? "disc--ink" : "disc--soft"}`}>
                      <img className="disc__logo" src={logoUrl} alt="" />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="carousel__bar">
        <div className="carousel__nav">
          <button
            type="button"
            className="icon-btn"
            aria-label="Slide anterior"
            onClick={() => goTo(current - 1)}
          >
            <Icon d="M15 5l-7 7 7 7" />
          </button>
          <button
            type="button"
            className="icon-btn"
            aria-label="Próximo slide"
            onClick={() => goTo(current + 1)}
          >
            <Icon d="M9 5l7 7-7 7" />
          </button>
          <button
            type="button"
            className="icon-btn"
            aria-label={
              playing ? "Pausar a troca automática" : "Retomar a troca automática"
            }
            onClick={() => setPlaying((value) => !value)}
          >
            {playing ? (
              <Icon d="M7 5h3v14H7zM14 5h3v14h-3z" filled />
            ) : (
              <Icon d="M8 5l11 7-11 7z" filled />
            )}
          </button>
        </div>

        <div className="belt" role="group" aria-label="Escolher slide">
          {slides.map((slide, position) => (
            <button
              key={slide.id}
              type="button"
              className={`belt__grau${position === current ? " is-active" : ""}`}
              aria-label={`Ir para o slide ${position + 1} de ${count}`}
              aria-current={position === current ? "true" : undefined}
              onClick={() => goTo(position)}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
