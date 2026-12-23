import React, { useState } from "react";
import { useAuth } from "../lib/authContext";

interface HeaderProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

const OFICINA_LOGO = `${import.meta.env.BASE_URL}oficina-da-luta.png`;

const MATRICULA_URL = `${import.meta.env.BASE_URL}matricula.html`;

const NAV_ITEMS: { id: string; label: string; href?: string }[] = [
  { id: "home", label: "Início" },
  { id: "vitrine", label: "Atletas" },
  { id: "unidades", label: "Horários" },
  { id: "videos", label: "Vídeos" },
  { id: "matricula", label: "Matrícula", href: MATRICULA_URL },
  { id: "contato", label: "Contato" },
];

export const Header: React.FC<HeaderProps> = ({ currentPage, onNavigate }) => {
  const [open, setOpen] = useState(false);
  const activeId = currentPage === "perfil-aluno" ? "vitrine" : currentPage;
  const { ready, user, profile, error, signInWithGoogle, logout } = useAuth();
  const isModerator = profile?.role === "professor" || profile?.role === "admin";
  const go = (page: string) => {
    setOpen(false);
    onNavigate(page);
  };

  return (
    <header
      className="site-header"
      onKeyDown={(event) => {
        if (event.key === "Escape") setOpen(false);
      }}
    >
      <div className="site-header__inner">
        <button
          type="button"
          className="brand"
          onClick={() => go("home")}
          aria-label="Oficina da Luta: início"
        >
          <span className="brand__feature">
            <img
              className="brand__logo brand__logo--oficina"
              src={OFICINA_LOGO}
              alt="Oficina da Luta"
              width="44"
              height="44"
              style={{ width: "44px", height: "44px", maxWidth: "44px", objectFit: "contain" }}
            />
            <span className="brand__text">
              <span className="brand__name">OFICINA DA LUTA</span>
              <span className="brand__sub">Jiu-Jitsu · Duque de Caxias</span>
            </span>
          </span>
        </button>

        <button
          type="button"
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="menu-principal"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="menu-toggle__bars" aria-hidden="true" />
          {open ? "Fechar" : "Menu"}
        </button>

        <nav
          id="menu-principal"
          className={`nav${open ? " is-open" : ""}`}
          aria-label="Navegação principal"
        >
          {NAV_ITEMS.map((item) =>
            item.href ? (
              <a
                key={item.id}
                className="nav__link"
                href={item.href}
                style={{ textDecoration: "none", display: "inline-block" }}
              >
                {item.label}
              </a>
            ) : (
              <button
                key={item.id}
                type="button"
                className="nav__link"
                aria-current={activeId === item.id ? "page" : undefined}
                onClick={() => go(item.id)}
              >
                {item.label}
              </button>
            )
          )}

          <button
            type="button"
            className="btn btn--primary btn--sm nav__cta"
            onClick={() => go("contato")}
          >
            Agendar aula experimental
          </button>

          <div className="nav__auth">
            {error && <span className="nav__auth-error">{error}</span>}
            {ready && user ? (
              <>
                <button
                  type="button"
                  className="nav__link"
                  onClick={() => go("aluno-responsavel")}
                >
                  Minha área
                </button>
                {isModerator && (
                  <button
                    type="button"
                    className="nav__link"
                    onClick={() => go("moderacao")}
                  >
                    Painel
                  </button>
                )}
                {(profile?.role === "admin" || profile?.role === "professor") && (
                  <button type="button" className="nav__link" onClick={() => go("chat")}>
                    Chat
                  </button>
                )}
                {profile?.role === "admin" && (
                  <button
                    type="button"
                    className="nav__link"
                    onClick={() => go("carrossel")}
                  >
                    Carrossel
                  </button>
                )}
                <button
                  type="button"
                  className="nav__link"
                  onClick={() => {
                    setOpen(false);
                    void logout();
                  }}
                >
                  Sair
                </button>
              </>
            ) : (
              <button
                type="button"
                className="nav__link"
                onClick={() => {
                  setOpen(false);
                  void signInWithGoogle();
                }}
              >
                Entrar com Google
              </button>
            )}
          </div>

          <div className="nav__extra">
            <button
              type="button"
              className="nav__link"
              onClick={() => go("privacidade")}
            >
              Privacidade (LGPD)
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
};