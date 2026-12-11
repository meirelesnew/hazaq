import React, { useState } from "react";
import hazaqLogoUrl from "../assets/logo.png";
import { useAuth } from "../lib/authContext";

interface HeaderProps { currentPage: string; onNavigate: (page: string) => void; }
<<<<<<< Updated upstream
=======
const OFICINA_LOGO = `${import.meta.env.BASE_URL}oficina-da-luta.png`;
>>>>>>> Stashed changes
const NAV_ITEMS = [
  { id: "home", label: "Início" },
  { id: "vitrine", label: "Atletas" },
  { id: "unidades", label: "Horários" },
  { id: "contato", label: "Contato" },
];

export const Header: React.FC<HeaderProps> = ({ currentPage, onNavigate }) => {
  const [open, setOpen] = useState(false);
  const activeId = currentPage === "perfil-aluno" ? "vitrine" : currentPage;
  const { ready, user, profile, error, signInWithGoogle, logout } = useAuth();
  const isModerator = profile?.role === "professor" || profile?.role === "admin";
  const go = (page: string) => { setOpen(false); onNavigate(page); };
  return (
    <header className="site-header" onKeyDown={(event) => { if (event.key === "Escape") setOpen(false); }}>
      <div className="site-header__inner">
<<<<<<< Updated upstream
        <button type="button" className="brand" onClick={() => go("home")} aria-label="Oficina da Luta em destaque, em parceria com HAZÁQ: início">
          <span className="brand__feature">
            <img className="brand__logo brand__logo--oficina" src="/oficina-da-luta.png" alt="" width="52" height="52" />
            <span className="brand__text"><span className="brand__name">OFICINA DA LUTA</span><span className="brand__sub">Jiu-Jitsu · Jardim Primavera</span></span>
          </span>
          <span className="brand__partner">em parceria com <img src={hazaqLogoUrl} alt="HAZÁQ" /></span>
        </button>
        <button type="button" className="menu-toggle" aria-expanded={open} aria-controls="menu-principal" onClick={() => setOpen(v => !v)}><span className="menu-toggle__bars" aria-hidden="true" />{open ? "Fechar" : "Menu"}</button>
        <nav id="menu-principal" className={`nav${open ? " is-open" : ""}`} aria-label="Navegação principal">
          {NAV_ITEMS.map(item => <button key={item.id} type="button" className="nav__link" aria-current={activeId === item.id ? "page" : undefined} onClick={() => go(item.id)}>{item.label}</button>)}
          <button type="button" className="btn btn--primary btn--sm nav__cta" onClick={() => go("contato")}>Agendar aula experimental</button>
          <div className="nav__auth">{error && <span className="nav__auth-error">{error}</span>}{ready && user ? <>
            <button type="button" className="nav__link" onClick={() => go("aluno-responsavel")}>Minha área</button>
            {isModerator && <button type="button" className="nav__link" onClick={() => go("moderacao")}>Painel</button>}
            <button type="button" className="nav__link" onClick={() => { setOpen(false); void logout(); }}>Sair</button>
          </> : <button type="button" className="nav__link" onClick={() => { setOpen(false); void signInWithGoogle(); }}>Entrar com Google</button>}</div>
=======
        <button type="button" className="brand" onClick={() => go("home")} aria-label="Oficina da Luta em destaque, em parceria com HAZÁQ">
          <span className="brand__feature"><img className="brand__logo brand__logo--oficina" src={OFICINA_LOGO} alt="" width="48" height="48"/><span className="brand__text"><span className="brand__name">OFICINA DA LUTA</span><span className="brand__sub">Jiu-Jitsu · Duque de Caxias</span></span></span>
          <span className="brand__partner">em parceria com HAZÁQ</span>
        </button>
        <button type="button" className="menu-toggle" aria-expanded={open} aria-controls="menu-principal" onClick={() => setOpen(v => !v)}><span className="menu-toggle__bars" aria-hidden="true"/>{open ? "Fechar" : "Menu"}</button>
        <nav id="menu-principal" className={`nav${open ? " is-open" : ""}`} aria-label="Navegação principal">
          {NAV_ITEMS.map(item => <button key={item.id} type="button" className="nav__link" aria-current={activeId === item.id ? "page" : undefined} onClick={() => go(item.id)}>{item.label}</button>)}
          <button type="button" className="btn btn--primary btn--sm nav__cta" onClick={() => go("contato")}>Aula experimental</button>
          <div className="nav__auth">{error && <span className="nav__auth-error">{error}</span>}{ready && user ? <><button type="button" className="nav__link" onClick={() => go("aluno-responsavel")}>Minha área</button>{isModerator && <button type="button" className="nav__link" onClick={() => go("moderacao")}>Painel</button>}<button type="button" className="nav__link" onClick={() => {setOpen(false);void logout();}}>Sair</button></> : <button type="button" className="nav__link" onClick={() => {setOpen(false);void signInWithGoogle();}}>Entrar</button>}</div>
>>>>>>> Stashed changes
          <div className="nav__extra"><button type="button" className="nav__link" onClick={() => go("privacidade")}>Privacidade (LGPD)</button></div>
        </nav>
      </div>
    </header>
  );
};
