import React, { useState } from "react";
import logoUrl from "../assets/logo.png";
import { useAuth } from "../lib/authContext";

interface HeaderProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

const NAV_ITEMS = [
  { id: "home", label: "Início" },
  { id: "vitrine", label: "Atletas" },
  { id: "unidades", label: "Equipe" },
  { id: "contato", label: "Contato" },
];

export const Header: React.FC<HeaderProps> = ({ currentPage, onNavigate }) => {
  const [open, setOpen] = useState(false);
  const activeId = currentPage === "perfil-aluno" ? "vitrine" : currentPage;
  const { ready, user, profile, error, signInWithGoogle, logout } = useAuth();
  const isModerator = profile?.role === "professor" || profile?.role === "admin";
  const firstName = (profile?.displayName ?? profile?.email ?? "Conectado").split(" ")[0];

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
          aria-label="HAZÁQ C.E/JP, Academia de Jiu-Jitsu: ir para o início"
        >
          <img className="brand__logo" src={logoUrl} alt="" width="44" height="44" />
          <span className="brand__text">
            <span className="brand__name">HAZÁQ C.E/JP</span>
            <span className="brand__sub">Academia de Jiu-Jitsu</span>
          </span>
        </button>

        <button
          type="button"
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="menu-principal"
          onClick={() => setOpen((value) => !value)}
        >
          <span className="menu-toggle__bars" aria-hidden="true" />
          {open ? "Fechar" : "Menu"}
        </button>

        <nav
          id="menu-principal"
          className={`nav${open ? " is-open" : ""}`}
          aria-label="Navegação principal"
        >
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className="nav__link"
              aria-current={activeId === item.id ? "page" : undefined}
              onClick={() => go(item.id)}
            >
              {item.label}
            </button>
          ))}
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
                {isModerator && (
                  <button type="button" className="nav__link" onClick={() => go("moderacao")}>
                    Painel
                  </button>
                )}
                <span className="chip" title={profile?.email ?? undefined}>
                  {firstName}
                </span>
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
            <button type="button" className="nav__link" onClick={() => go("privacidade")}>
              Privacidade (LGPD)
            </button>
            <button
              type="button"
              className="nav__link"
              onClick={() => go("aluno-responsavel")}
            >
              Área do aluno e responsável
            </button>
            <button type="button" className="nav__link" onClick={() => go("moderacao")}>
              Painel de professores e ADM
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
};
