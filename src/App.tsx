import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import "./styles/theme.css";
<<<<<<< Updated upstream
=======
import "./styles/overrides.css";
>>>>>>> Stashed changes
import hazaqLogoUrl from "./assets/logo.png";
import { DESTAQUES_EVENTOS } from "./data/eventos";
import { UNIT_SCHEDULES } from "./data/horarios";
import { useAuth } from "./lib/authContext";
import { useStudents } from "./lib/students";
import { isFirebaseConfigured } from "./lib/firebase";
import { Header } from "./components/Header";
import { HeroCarousel } from "./components/HeroCarousel";
import { StudentCard } from "./components/StudentCard";
import { StudentProfileView } from "./components/StudentProfileView";
import { ConsentCheckbox } from "./components/ConsentCheckbox";
import { MyAthletesPage } from "./components/MyAthletesPage";
import { ReviewPanel } from "./components/ReviewPanel";
import { UnitSchedules } from "./components/UnitSchedules";
import { athleteHash, parseAthleteHash } from "./lib/route";

const WHATSAPP_NUMBER = "55219792250406";
const BASE_PATH = import.meta.env.BASE_URL;
const PAGE_TITLES: Record<string, string> = {
<<<<<<< Updated upstream
  home: "Oficina da Luta + HAZÁQ | Jiu-Jitsu",
  vitrine: "Atletas | Oficina da Luta + HAZÁQ",
  "perfil-aluno": "Currículo do atleta | Oficina da Luta + HAZÁQ",
  unidades: "Horários e unidades | Oficina da Luta + HAZÁQ",
  contato: "Aula experimental e contato | Oficina da Luta + HAZÁQ",
  privacidade: "Privacidade (LGPD) | Oficina da Luta + HAZÁQ",
  "aluno-responsavel": "Área do aluno e responsável | Oficina da Luta + HAZÁQ",
  moderacao: "Painel de moderação | Oficina da Luta + HAZÁQ",
=======
  home: "Oficina da Luta + HAZÁQ | Jiu-Jitsu", vitrine: "Atletas | Oficina da Luta + HAZÁQ",
  "perfil-aluno": "Currículo do atleta | Oficina da Luta + HAZÁQ", unidades: "Horários e unidades | Oficina da Luta + HAZÁQ",
  contato: "Aula experimental e contato | Oficina da Luta + HAZÁQ", privacidade: "Privacidade (LGPD) | Oficina da Luta + HAZÁQ",
  "aluno-responsavel": "Área do aluno e responsável | Oficina da Luta + HAZÁQ", moderacao: "Painel de moderação | Oficina da Luta + HAZÁQ",
>>>>>>> Stashed changes
};

export function App() {
  const [currentPage, setCurrentPage] = useState<string>(() => parseAthleteHash(window.location.hash) ? "perfil-aluno" : "home");
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(() => parseAthleteHash(window.location.hash));
  const { profile } = useAuth();
  const { students, loading: studentsLoading, notice: studentsNotice, patchStudent, removeStudent, createTrialRequest, createPrivacyRequest } = useStudents(profile);
  const [unitFilter, setUnitFilter] = useState("todas");
  const [classFilter, setClassFilter] = useState("todas");
  const [achievementFilter, setAchievementFilter] = useState("todas");
  const [trialName, setTrialName] = useState("");
  const [trialContact, setTrialContact] = useState("");
  const [trialUnit, setTrialUnit] = useState("Campos Elíseos");
  const [trialClassType, setTrialClassType] = useState("Adulto");
  const [trialIsMinor, setTrialIsMinor] = useState(false);
  const [trialGuardianName, setTrialGuardianName] = useState("");
  const [trialConsent, setTrialConsent] = useState(false);
  const [trialSubmitted, setTrialSubmitted] = useState(false);
  const [trialError, setTrialError] = useState("");
  const [privacyTargetId, setPrivacyTargetId] = useState("aluno-1");
  const [privacyAction, setPrivacyAction] = useState<"ocultar" | "excluir">("ocultar");
  const [privacyFeedback, setPrivacyFeedback] = useState("");
  const [privacyContact, setPrivacyContact] = useState("");

  useEffect(() => {
<<<<<<< Updated upstream
    const sync = () => {
      const id = parseAthleteHash(window.location.hash);
      if (id) { setSelectedStudentId(id); setCurrentPage("perfil-aluno"); }
      else setCurrentPage(prev => prev === "perfil-aluno" ? "vitrine" : prev);
    };
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

=======
    const sync = () => { const id = parseAthleteHash(window.location.hash); if (id) { setSelectedStudentId(id); setCurrentPage("perfil-aluno"); } else setCurrentPage(prev => prev === "perfil-aluno" ? "vitrine" : prev); };
    window.addEventListener("popstate", sync); return () => window.removeEventListener("popstate", sync);
  }, []);
>>>>>>> Stashed changes
  const approvedStudents = useMemo(() => students.filter(s => s.moderationStatus === "aprovado" && s.lgpdConsentAccepted), [students]);
  const filteredStudents = useMemo(() => approvedStudents.filter(student => {
    if (unitFilter !== "todas" && student.unitName !== unitFilter) return false;
    if (classFilter !== "todas" && student.classGroup !== classFilter) return false;
    if (achievementFilter !== "todas" && !student.milestones.some(m => m.authorized && m.type === achievementFilter)) return false;
    return true;
  }), [approvedStudents, unitFilter, classFilter, achievementFilter]);
  const selectedStudent = useMemo(() => students.find(s => s.id === selectedStudentId) ?? null, [students, selectedStudentId]);
<<<<<<< Updated upstream

  useEffect(() => {
    document.title = currentPage === "perfil-aluno" && selectedStudent
      ? `Currículo de ${selectedStudent.displayNameOrNickname} | Oficina da Luta + HAZÁQ`
      : (PAGE_TITLES[currentPage] ?? PAGE_TITLES.home);
  }, [currentPage, selectedStudent]);

  const navigate = (page: string) => {
    if (parseAthleteHash(window.location.hash)) window.history.replaceState(null, "", window.location.pathname + window.location.search);
    setCurrentPage(page); setTrialSubmitted(false); setPrivacyFeedback(""); window.scrollTo({ top: 0 });
  };
  const handleSelectStudent = (id: string) => {
    setSelectedStudentId(id); setCurrentPage("perfil-aluno"); window.history.pushState(null, "", athleteHash(id)); window.scrollTo({ top: 0 });
  };
  const effectivePrivacyTargetId = students.some(s => s.id === privacyTargetId) ? privacyTargetId : (students[0]?.id ?? "");
  const handlePrivacyRequest = async (e: FormEvent) => {
    e.preventDefault(); if (!effectivePrivacyTargetId) return;
    if (isFirebaseConfigured) {
      try {
        await createPrivacyRequest({ studentId: effectivePrivacyTargetId, action: privacyAction, contact: privacyContact.trim() });
        setPrivacyContact(""); setPrivacyFeedback("Solicitação registrada. A equipe vai confirmar sua identidade antes de agir.");
      } catch (error) { console.warn("Falha no pedido LGPD:", error); setPrivacyFeedback("Não foi possível registrar agora."); }
      return;
    }
    if (privacyAction === "excluir") { removeStudent(effectivePrivacyTargetId); setPrivacyFeedback("Demonstração: registro removido apenas neste navegador."); }
    else { patchStudent(effectivePrivacyTargetId, { moderationStatus: "oculto" }); setPrivacyFeedback("Demonstração: perfil ocultado apenas neste navegador."); }
  };
  const handleTrialSubmit = async (e: FormEvent) => {
    e.preventDefault(); if (!trialConsent || (trialIsMinor && !trialGuardianName.trim())) return;
    setTrialError("");
    if (isFirebaseConfigured) {
      try { await createTrialRequest({ name: trialName, unit: trialUnit, classType: trialClassType, isMinor: trialIsMinor, guardianName: trialGuardianName.trim() || undefined, contact: trialContact.trim(), lgpdConsentAccepted: true }); }
      catch (error) { console.warn("Falha ao enviar solicitação:", error); setTrialError("Não foi possível enviar agora. Tente novamente."); return; }
    }
=======
  useEffect(() => { document.title = currentPage === "perfil-aluno" && selectedStudent ? `Currículo de ${selectedStudent.displayNameOrNickname} | Oficina da Luta + HAZÁQ` : (PAGE_TITLES[currentPage] ?? PAGE_TITLES.home); }, [currentPage, selectedStudent]);
  const navigate = (page: string) => { if (parseAthleteHash(window.location.hash)) window.history.replaceState(null, "", window.location.pathname + window.location.search); setCurrentPage(page); setTrialSubmitted(false); setPrivacyFeedback(""); window.scrollTo({ top: 0 }); };
  const handleSelectStudent = (id: string) => { setSelectedStudentId(id); setCurrentPage("perfil-aluno"); window.history.pushState(null, "", athleteHash(id)); window.scrollTo({ top: 0 }); };
  const effectivePrivacyTargetId = students.some(s => s.id === privacyTargetId) ? privacyTargetId : (students[0]?.id ?? "");
  const handlePrivacyRequest = async (e: FormEvent) => { e.preventDefault(); if (!effectivePrivacyTargetId) return; if (isFirebaseConfigured) { try { await createPrivacyRequest({ studentId: effectivePrivacyTargetId, action: privacyAction, contact: privacyContact.trim() }); setPrivacyContact(""); setPrivacyFeedback("Solicitação registrada. A equipe vai confirmar sua identidade antes de agir."); } catch (error) { console.warn("Falha no pedido LGPD:", error); setPrivacyFeedback("Não foi possível registrar agora."); } return; } if (privacyAction === "excluir") { removeStudent(effectivePrivacyTargetId); setPrivacyFeedback("Demonstração: registro removido apenas neste navegador."); } else { patchStudent(effectivePrivacyTargetId, { moderationStatus: "oculto" }); setPrivacyFeedback("Demonstração: perfil ocultado apenas neste navegador."); } };
  const handleTrialSubmit = async (e: FormEvent) => {
    e.preventDefault(); if (!trialConsent || (trialIsMinor && !trialGuardianName.trim())) return;
    setTrialError("");
    const message = ["Olá! Quero agendar uma aula experimental na Oficina da Luta.", `Nome: ${trialName.trim()}`, `Unidade: ${trialUnit}`, `Turma: ${trialClassType}`, `Contato: ${trialContact.trim()}`, ...(trialIsMinor ? [`Aluno menor de idade; responsável: ${trialGuardianName.trim()}`] : [])].join("\n");
    if (isFirebaseConfigured) { try { await createTrialRequest({ name: trialName, unit: trialUnit, classType: trialClassType, isMinor: trialIsMinor, guardianName: trialGuardianName.trim() || undefined, contact: trialContact.trim(), lgpdConsentAccepted: true }); } catch (error) { console.warn("Falha ao enviar solicitação:", error); setTrialError("Não foi possível registrar o pedido. Tente novamente."); return; } }
    try { sessionStorage.setItem("trial-whatsapp-message", message); } catch { /* storage may be disabled */ }
>>>>>>> Stashed changes
    setTrialSubmitted(true);
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  };

<<<<<<< Updated upstream
  return <div className="app">
    <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
    <Header currentPage={currentPage} onNavigate={navigate} />
    <main id="conteudo">
      {studentsLoading && <p className="container notice" role="status">Carregando dados do Firebase…</p>}
      {currentPage === "home" && <>
        <section className="container hero" aria-label="Apresentação da academia">
          <div className="hero__text"><p className="brand-lockup">Oficina da Luta <span>+</span> HAZÁQ</p><h1 className="hero__title">Atitude, vontade e disciplina dentro e fora do tatame</h1><p className="hero__lead">Jiu-Jitsu e formação esportiva nas unidades de Campos Elíseos e Jardim Primavera.</p><div className="hero__actions"><button className="btn btn--primary" onClick={() => navigate("contato")}>Agendar aula experimental</button><button className="btn btn--ghost" onClick={() => navigate("vitrine")}>Conhecer os atletas</button></div></div>
          <div className="hero__brandmarks"><img className="hero__logo hero__logo--oficina" src="/oficina-da-luta.png" alt="Oficina da Luta"/><p>em parceria com</p><img className="hero__logo hero__logo--hazaq" src={hazaqLogoUrl} alt="HAZÁQ Jiu-Jitsu"/></div>
        </section>
        <div className="container"><HeroCarousel eventos={DESTAQUES_EVENTOS} atletas={approvedStudents} onNavigate={navigate} onSelectStudent={handleSelectStudent}/></div>
        <section className="band"><div className="container"><div className="section__head"><div><h2>Atletas em destaque</h2><p className="section__intro">Histórias e conquistas publicadas após revisão da equipe.</p></div><button className="link-btn" onClick={() => navigate("vitrine")}>Ver atletas</button></div>{approvedStudents.length === 0 ? <p className="notice">Ainda não há perfis aprovados para exibir.</p> : <div className="athletes">{approvedStudents.slice(0,3).map(s => <StudentCard key={s.id} student={s} onSelectStudent={handleSelectStudent}/>)}</div>}</div></section>
        <UnitSchedules />
        <div className="container"><section className="cta on-dark"><h2 className="cta__title">Venha conhecer o tatame</h2><button className="btn btn--yellow" onClick={() => navigate("contato")}>Agendar aula experimental</button></section></div>
      </>}
      {currentPage === "unidades" && <UnitSchedules />}
      {currentPage === "vitrine" && <section className="container page"><div className="page__head"><h1>Portfólios dos atletas</h1><p className="page__lead">Perfis exibidos com consentimento, após aprovação do professor ou administrador.</p></div>{studentsNotice && <p className="notice">{studentsNotice}</p>}<div className="filters"><label className="field">Unidade<select className="input" value={unitFilter} onChange={e => setUnitFilter(e.target.value)}><option value="todas">Todas</option><option>Campos Elíseos</option><option>Jardim Primavera</option></select></label><label className="field">Turma<select className="input" value={classFilter} onChange={e => setClassFilter(e.target.value)}><option value="todas">Todas</option><option>Infantojuvenil</option><option>Adulto</option></select></label><label className="field">Conquista<select className="input" value={achievementFilter} onChange={e => setAchievementFilter(e.target.value)}><option value="todas">Todas</option><option value="graduacao">Graduação</option><option value="campeonato">Campeonato</option><option value="marco">Marco</option></select></label></div>{filteredStudents.length === 0 ? <p className="notice">Nenhum portfólio aprovado corresponde aos filtros.</p> : <div className="athletes">{filteredStudents.map(s => <StudentCard key={s.id} student={s} onSelectStudent={handleSelectStudent}/>)}</div>}</section>}
      {currentPage === "perfil-aluno" && (selectedStudent ? <StudentProfileView student={selectedStudent} onBackToShowcase={() => navigate("vitrine")} onGoToTrial={() => navigate("contato")}/> : <section className="container page"><p className="page__lead">{studentsLoading ? "Carregando…" : "Currículo indisponível ou link incorreto."}</p><button className="btn btn--ghost" onClick={() => navigate("vitrine")}>Ver atletas</button></section>)}
      {currentPage === "contato" && <section className="container page"><div className="page__head"><h1>Agendar aula experimental</h1><p className="page__lead">Escolha unidade e turma. Para menor, informe o responsável legal.</p></div>{!isFirebaseConfigured && <p className="notice">Demonstração: o formulário ainda não envia à equipe.</p>}{trialSubmitted ? <div className="notice notice--ok"><p>Solicitação {isFirebaseConfigured ? "registrada" : "simulada"} para <strong>{trialName || "o aluno"}</strong> na unidade <strong>{trialUnit}</strong> ({trialClassType}).</p><button className="btn btn--ghost" onClick={() => {setTrialSubmitted(false);setTrialName("");setTrialContact("");setTrialGuardianName("");setTrialConsent(false);}}>Nova solicitação</button></div> : <form className="form" onSubmit={handleTrialSubmit}><label className="field">Nome ou apelido<input className="input" value={trialName} onChange={e=>setTrialName(e.target.value)} required minLength={2} maxLength={80}/></label><label className="field">WhatsApp ou telefone<input className="input" type="tel" value={trialContact} onChange={e=>setTrialContact(e.target.value)} required minLength={8} maxLength={40}/></label><label className="field">Unidade<select className="input" value={trialUnit} onChange={e=>setTrialUnit(e.target.value)}><option>Campos Elíseos</option><option>Jardim Primavera</option></select></label><label className="field">Turma<select className="input" value={trialClassType} onChange={e=>setTrialClassType(e.target.value)}><option>Infantil</option><option>Juvenil</option><option>Adulto</option></select></label><label className="check"><input type="checkbox" checked={trialIsMinor} onChange={e=>setTrialIsMinor(e.target.checked)}/><span>O aluno é menor de idade</span></label>{trialIsMinor && <label className="field">Nome do responsável<input className="input" value={trialGuardianName} onChange={e=>setTrialGuardianName(e.target.value)} required/></label>}<ConsentCheckbox checked={trialConsent} onChange={setTrialConsent} isMinorGuardianFlow={trialIsMinor}/>{trialError && <p className="notice" role="alert">{trialError}</p>}<button className="btn btn--primary" disabled={!trialConsent}>Enviar solicitação</button></form>}</section>}
      {currentPage === "privacidade" && <section className="container page"><div className="page__head"><h1>Privacidade e proteção de dados (LGPD)</h1><p className="page__lead">Dados privados não são exibidos publicamente. Menores exigem autorização do responsável legal.</p></div><form className="form" onSubmit={handlePrivacyRequest}><h2>Solicitar ocultação ou exclusão</h2><label className="field">Perfil<select className="input" value={effectivePrivacyTargetId} onChange={e=>setPrivacyTargetId(e.target.value)}>{students.map(s=><option key={s.id} value={s.id}>{s.displayNameOrNickname} ({s.unitName})</option>)}</select></label><label className="field">Ação<select className="input" value={privacyAction} onChange={e=>setPrivacyAction(e.target.value as "ocultar"|"excluir")}><option value="ocultar">Ocultar</option><option value="excluir">Excluir</option></select></label><label className="field">WhatsApp ou e-mail para confirmar identidade<input className="input" value={privacyContact} onChange={e=>setPrivacyContact(e.target.value)} required minLength={8} maxLength={100}/></label><button className="btn btn--primary">Enviar solicitação</button></form>{privacyFeedback && <p className="notice notice--ok">{privacyFeedback}</p>}</section>}
      {currentPage === "aluno-responsavel" && (isFirebaseConfigured ? <MyAthletesPage onOpenProfile={handleSelectStudent}/> : <section className="container page"><h1>Área do atleta/responsável</h1><p className="notice">Configure o Firebase para cadastrar.</p></section>)}
      {currentPage === "moderacao" && (isFirebaseConfigured ? <ReviewPanel/> : <section className="container page"><h1>Painel de professores e ADM</h1><p className="notice">Configure o Firebase para usar o painel.</p></section>)}
    </main>
    <footer className="site-footer"><div className="container site-footer__grid"><div><div className="site-footer__brand"><img className="site-footer__logo" src={hazaqLogoUrl} alt="" width="48" height="48"/><p className="site-footer__title">HAZÁQ C.E/JP</p></div><p>Equipe parceira da Oficina da Luta · Jiu-Jitsu em Campos Elíseos e Jardim Primavera.</p><p className="site-footer__motto">ATITUDE | VONTADE | DISCIPLINA</p></div><div><p className="site-footer__title">Oficina da Luta</p><p>Instagram <a href="https://instagram.com/oficinadaluta_rj" target="_blank" rel="noreferrer">@oficinadaluta_rj</a></p><p>Contato: <a href="https://wa.me/5521979250406">(21) 97925-0406</a></p></div><div><p className="site-footer__title">Atletas e equipe</p><button className="footer-link" onClick={() => navigate("privacidade")}>Privacidade (LGPD)</button><br/><button className="footer-link" onClick={() => navigate("aluno-responsavel")}>Minha área</button><br/><button className="footer-link" onClick={() => navigate("moderacao")}>Painel</button></div></div><p className="container site-footer__legal">Horários e valores devem ser confirmados com a equipe antes da visita ou contratação.</p></footer>
=======
  return <div className="app"><a className="skip-link" href="#conteudo">Pular para o conteúdo</a><Header currentPage={currentPage} onNavigate={navigate}/><main id="conteudo">
    {studentsLoading && <p className="container notice" role="status">Carregando dados do Firebase…</p>}
    {currentPage === "home" && <><section className="container hero" aria-label="Apresentação da academia"><div className="hero__text"><p className="brand-lockup">Oficina da Luta <span>+</span> HAZÁQ</p><h1 className="hero__title">Atitude, vontade e disciplina dentro e fora do tatame</h1><p className="hero__lead">Jiu-Jitsu e formação esportiva nas unidades de Campos Elíseos e Jardim Primavera.</p><div className="hero__actions"><button className="btn btn--primary" onClick={() => navigate("contato")}>Agendar aula experimental</button><button className="btn btn--ghost" onClick={() => navigate("vitrine")}>Conhecer os atletas</button></div></div><div className="hero__brandmarks"><img className="hero__logo hero__logo--oficina" src={`${BASE_PATH}oficina-da-luta.png`} alt="Oficina da Luta"/><p>em parceria com HAZÁQ</p></div></section><div className="container"><HeroCarousel eventos={DESTAQUES_EVENTOS} atletas={approvedStudents} onNavigate={navigate} onSelectStudent={handleSelectStudent}/></div><section className="band"><div className="container"><div className="section__head"><div><h2>Atletas em destaque</h2><p className="section__intro">Histórias e conquistas publicadas após revisão da equipe.</p></div><button className="link-btn" onClick={() => navigate("vitrine")}>Ver atletas</button></div>{approvedStudents.length === 0 ? <p className="notice">Ainda não há perfis aprovados para exibir.</p> : <div className="athletes">{approvedStudents.slice(0,3).map(s => <StudentCard key={s.id} student={s} onSelectStudent={handleSelectStudent}/>)}</div>}</div></section><UnitSchedules/><div className="container"><section className="cta on-dark"><h2 className="cta__title">Venha conhecer o tatame</h2><button className="btn btn--yellow" onClick={() => navigate("contato")}>Agendar aula experimental</button></section></div></>}
    {currentPage === "unidades" && <UnitSchedules/>}
    {currentPage === "vitrine" && <section className="container page"><div className="page__head"><h1>Portfólios dos atletas</h1><p className="page__lead">Perfis exibidos com consentimento, após aprovação do professor ou administrador.</p></div>{studentsNotice && <p className="notice">{studentsNotice}</p>}<div className="filters"><label className="field">Unidade<select className="input" value={unitFilter} onChange={e => setUnitFilter(e.target.value)}><option value="todas">Todas</option><option>Campos Elíseos</option><option>Jardim Primavera</option></select></label><label className="field">Turma<select className="input" value={classFilter} onChange={e => setClassFilter(e.target.value)}><option value="todas">Todas</option><option>Infantojuvenil</option><option>Adulto</option></select></label><label className="field">Conquista<select className="input" value={achievementFilter} onChange={e => setAchievementFilter(e.target.value)}><option value="todas">Todas</option><option value="graduacao">Graduação</option><option value="campeonato">Campeonato</option><option value="marco">Marco</option></select></label></div>{filteredStudents.length === 0 ? <p className="notice">Nenhum portfólio aprovado corresponde aos filtros.</p> : <div className="athletes">{filteredStudents.map(s => <StudentCard key={s.id} student={s} onSelectStudent={handleSelectStudent}/>)}</div>}</section>}
    {currentPage === "perfil-aluno" && (selectedStudent ? <StudentProfileView student={selectedStudent} onBackToShowcase={() => navigate("vitrine")} onGoToTrial={() => navigate("contato")}/> : <section className="container page"><p className="page__lead">{studentsLoading ? "Carregando…" : "Currículo indisponível ou link incorreto."}</p><button className="btn btn--ghost" onClick={() => navigate("vitrine")}>Ver atletas</button></section>)}
    {currentPage === "contato" && <section className="container page"><div className="page__head"><h1>Agendar aula experimental</h1><p className="page__lead">Preencha o pedido. Depois de registrar, o WhatsApp da Oficina abrirá com a mensagem pronta para você enviar.</p></div>{!isFirebaseConfigured && <p className="notice">Demonstração: o pedido não será gravado no banco, mas você ainda pode abrir o WhatsApp.</p>}{trialSubmitted ? <div className="notice notice--ok"><p>Pedido {isFirebaseConfigured ? "registrado" : "preparado"} para <strong>{trialName || "o aluno"}</strong> na unidade <strong>{trialUnit}</strong> ({trialClassType}). O WhatsApp foi aberto; toque em Enviar para encaminhar à equipe.</p><a className="btn btn--primary" href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(typeof sessionStorage !== "undefined" ? sessionStorage.getItem("trial-whatsapp-message") || "Olá! Quero agendar uma aula experimental na Oficina da Luta." : "Olá! Quero agendar uma aula experimental na Oficina da Luta.")}`} target="_blank" rel="noreferrer">Abrir WhatsApp da Oficina</a><p><button className="btn btn--ghost" onClick={() => {setTrialSubmitted(false);setTrialName("");setTrialContact("");setTrialGuardianName("");setTrialConsent(false);}}>Nova solicitação</button></p></div> : <form className="form" onSubmit={handleTrialSubmit}><label className="field">Nome ou apelido<input className="input" value={trialName} onChange={e=>setTrialName(e.target.value)} required minLength={2} maxLength={80}/></label><label className="field">Seu WhatsApp ou telefone<input className="input" type="tel" value={trialContact} onChange={e=>setTrialContact(e.target.value)} required minLength={8} maxLength={40}/></label><label className="field">Unidade<select className="input" value={trialUnit} onChange={e=>setTrialUnit(e.target.value)}><option>Campos Elíseos</option><option>Jardim Primavera</option></select></label><label className="field">Turma<select className="input" value={trialClassType} onChange={e=>setTrialClassType(e.target.value)}><option>Infantil</option><option>Juvenil</option><option>Adulto</option></select></label><label className="check"><input type="checkbox" checked={trialIsMinor} onChange={e=>setTrialIsMinor(e.target.checked)}/><span>O aluno é menor de idade</span></label>{trialIsMinor && <label className="field">Nome do responsável<input className="input" value={trialGuardianName} onChange={e=>setTrialGuardianName(e.target.value)} required/></label>}<ConsentCheckbox checked={trialConsent} onChange={setTrialConsent} isMinorGuardianFlow={trialIsMinor}/>{trialError && <p className="notice" role="alert">{trialError}</p>}<button className="btn btn--primary" disabled={!trialConsent}>Registrar e abrir WhatsApp</button></form>}</section>}
    {currentPage === "privacidade" && <section className="container page"><div className="page__head"><h1>Privacidade e proteção de dados (LGPD)</h1><p className="page__lead">Dados privados não são exibidos publicamente. Menores exigem autorização do responsável legal.</p></div><form className="form" onSubmit={handlePrivacyRequest}><h2>Solicitar ocultação ou exclusão</h2><label className="field">Perfil<select className="input" value={effectivePrivacyTargetId} onChange={e=>setPrivacyTargetId(e.target.value)}>{students.map(s=><option key={s.id} value={s.id}>{s.displayNameOrNickname} ({s.unitName})</option>)}</select></label><label className="field">Ação<select className="input" value={privacyAction} onChange={e=>setPrivacyAction(e.target.value as "ocultar"|"excluir")}><option value="ocultar">Ocultar</option><option value="excluir">Excluir</option></select></label><label className="field">WhatsApp ou e-mail para confirmar identidade<input className="input" value={privacyContact} onChange={e=>setPrivacyContact(e.target.value)} required minLength={8} maxLength={100}/></label><button className="btn btn--primary">Enviar solicitação</button></form>{privacyFeedback && <p className="notice notice--ok">{privacyFeedback}</p>}</section>}
    {currentPage === "aluno-responsavel" && (isFirebaseConfigured ? <MyAthletesPage onOpenProfile={handleSelectStudent}/> : <section className="container page"><h1>Área do atleta/responsável</h1><p className="notice">Configure o Firebase para cadastrar.</p></section>)}
    {currentPage === "moderacao" && (isFirebaseConfigured ? <ReviewPanel/> : <section className="container page"><h1>Painel de professores e ADM</h1><p className="notice">Configure o Firebase para usar o painel.</p></section>)}
  </main>
  <footer className="site-footer"><div className="container site-footer__grid"><div><div className="site-footer__brand"><img className="site-footer__logo" src={hazaqLogoUrl} alt="" width="48" height="48"/><p className="site-footer__title">HAZÁQ C.E/JP</p></div><p>Equipe parceira da Oficina da Luta · Jiu-Jitsu em Campos Elíseos e Jardim Primavera.</p><p className="site-footer__motto">ATITUDE | VONTADE | DISCIPLINA</p></div><div><p className="site-footer__title">Oficina da Luta</p><p>Instagram <a href="https://instagram.com/oficinadaluta_rj" target="_blank" rel="noreferrer">@oficinadaluta_rj</a></p><p>WhatsApp: <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer">(21) 97922-50406</a></p></div><div><p className="site-footer__title">Atletas e equipe</p><button className="footer-link" onClick={() => navigate("privacidade")}>Privacidade (LGPD)</button><br/><button className="footer-link" onClick={() => navigate("aluno-responsavel")}>Minha área</button><br/><button className="footer-link" onClick={() => navigate("moderacao")}>Painel</button></div></div><p className="container site-footer__legal">Horários e valores devem ser confirmados com a equipe antes da visita ou contratação.</p></footer>
>>>>>>> Stashed changes
  </div>;
}
export default App;
