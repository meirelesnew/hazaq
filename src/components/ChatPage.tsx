import React, { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useAuth } from "../lib/authContext";
import {
  cancelChatRequest,
  fetchMyChatMember,
  isValidNickname,
  requestChatAccess,
} from "../lib/chat";
import type { ChatMember, ChatMemberKind } from "../lib/chat";
import { CHAT_CONSENT_ADULT, CHAT_CONSENT_GUARDIAN, CHAT_RULES } from "../lib/consent";
import "./ChatPage.css";

interface ChatPageProps {
  onManage: () => void;
}

const Rules: React.FC = () => (
  <div className="chat__box">
    <h2>Regras do chat</h2>
    <ul className="chat__rules">
      {CHAT_RULES.map((rule) => (
        <li key={rule}>{rule}</li>
      ))}
    </ul>
  </div>
);

/** Chat da academia. Etapa 1: pedido de acesso, autorização e aprovação pela equipe. */
export const ChatPage: React.FC<ChatPageProps> = ({ onManage }) => {
  const { ready, user, profile, signInWithGoogle } = useAuth();
  const isStaff = profile?.role === "admin" || profile?.role === "professor";
  const uid = user?.uid ?? "";

  const [member, setMember] = useState<ChatMember | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [kind, setKind] = useState<ChatMemberKind>("adulto");
  const [fullName, setFullName] = useState("");
  const [nickname, setNickname] = useState("");
  const [studentName, setStudentName] = useState("");
  const [consent, setConsent] = useState(false);

  useEffect(() => {
    if (!uid) return;
    let cancelled = false;
    fetchMyChatMember(uid)
      .then((result) => {
        if (cancelled) return;
        setMember(result);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setError("Não foi possível carregar o seu cadastro do chat agora.");
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [uid]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (fullName.trim().split(/\s+/).length < 2) {
      setError("Escreva o seu nome completo (nome e sobrenome).");
      return;
    }
    if (!isValidNickname(nickname)) {
      setError("O apelido deve ter de 2 a 20 caracteres, só com letras, números, espaço, ponto, traço ou sublinhado.");
      return;
    }
    if (studentName.trim().length < 2) {
      setError("Informe o nome do(a) aluno(a) da academia.");
      return;
    }
    if (!consent) {
      setError("Marque a autorização para enviar o pedido.");
      return;
    }
    setBusy(true);
    try {
      await requestChatAccess(uid, { fullName, nickname, kind, studentName });
      setMember(await fetchMyChatMember(uid));
    } catch {
      setError("Não foi possível enviar o pedido agora. Tente de novo em instantes.");
    } finally {
      setBusy(false);
    }
  };

  const handleCancel = async () => {
    setBusy(true);
    setError("");
    try {
      await cancelChatRequest(uid);
      setMember(null);
      setConsent(false);
    } catch {
      setError("Não foi possível cancelar agora.");
    } finally {
      setBusy(false);
    }
  };

  const heading = (
    <header className="page__head">
      <h1>Chat da academia</h1>
      <p className="page__lead">
        Um espaço para alunos, responsáveis e professores conversarem, com supervisão da equipe.
      </p>
    </header>
  );

  const manageButton = isStaff && (
    <p>
      <button type="button" className="btn btn--ghost btn--sm" onClick={onManage}>
        Gerenciar participantes
      </button>
    </p>
  );

  if (!ready || (user && loading)) {
    return (
      <section className="container page">
        {heading}
        <p>Carregando…</p>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="container page">
        {heading}
        <Rules />
        <p className="notice">Entre com o Google para pedir acesso ao chat.</p>
        <button type="button" className="btn btn--primary" onClick={() => void signInWithGoogle()}>
          Entrar com Google
        </button>
      </section>
    );
  }

  if (member) {
    return (
      <section className="container page">
        {heading}
        {manageButton}
        {error && (
          <p className="notice" role="alert">
            {error}
          </p>
        )}
        {member.status === "pendente" && (
          <div className="chat__box">
            <h2>Pedido enviado</h2>
            <p>
              Recebemos o pedido de <strong>{member.nickname}</strong>. Um professor ou o administrador vai
              conferir e aprovar. Você será avisado aqui nesta página.
            </p>
            <div className="chat__actions">
              <button type="button" className="btn btn--ghost btn--sm" disabled={busy} onClick={() => void handleCancel()}>
                Cancelar pedido
              </button>
            </div>
          </div>
        )}
        {member.status === "aprovado" && (
          <div className="chat__box">
            <h2>Acesso aprovado</h2>
            <p>
              Seu acesso como <strong>{member.nickname}</strong> foi aprovado. O chat abre em breve, e este
              aviso será trocado pela sala de conversa.
            </p>
          </div>
        )}
        {member.status === "recusado" && (
          <div className="chat__box">
            <h2>Pedido não aprovado</h2>
            <p>A equipe não aprovou este pedido. Fale com a academia para entender o motivo.</p>
            <div className="chat__actions">
              <button type="button" className="btn btn--ghost btn--sm" disabled={busy} onClick={() => void handleCancel()}>
                Fazer um novo pedido
              </button>
            </div>
          </div>
        )}
        {member.status === "banido" && (
          <div className="chat__box">
            <h2>Acesso bloqueado</h2>
            <p>O seu acesso ao chat está bloqueado. Fale com a academia.</p>
          </div>
        )}
      </section>
    );
  }

  return (
    <section className="container page">
      {heading}
      {manageButton}
      <Rules />

      <form className="chat__box" onSubmit={(event) => void handleSubmit(event)}>
        <h2>Pedir acesso</h2>

        <div className="chat__choices" role="radiogroup" aria-label="Quem vai participar">
          <label className="lgpd-consent-label">
            <input type="radio" name="kind" checked={kind === "adulto"} onChange={() => setKind("adulto")} />
            <span>Tenho 18 anos ou mais e vou participar por mim mesmo(a).</span>
          </label>
          <label className="lgpd-consent-label">
            <input
              type="radio"
              name="kind"
              checked={kind === "menor-supervisionado"}
              onChange={() => setKind("menor-supervisionado")}
            />
            <span>Sou responsável e meu filho(a) menor vai participar usando esta conta, sob a minha supervisão.</span>
          </label>
        </div>

        <div className="field">
          <label htmlFor="chat-fullname">
            {kind === "adulto" ? "Seu nome completo" : "Nome completo do responsável"}
          </label>
          <input
            id="chat-fullname"
            type="text"
            maxLength={100}
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            autoComplete="name"
            required
          />
        </div>

        <div className="field">
          <label htmlFor="chat-student">
            {kind === "adulto" ? "Nome do aluno(a) na academia (pode ser você)" : "Nome do(a) menor, aluno(a) da academia"}
          </label>
          <input
            id="chat-student"
            type="text"
            maxLength={100}
            value={studentName}
            onChange={(event) => setStudentName(event.target.value)}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="chat-nickname">Apelido que vai aparecer no chat</label>
          <input
            id="chat-nickname"
            type="text"
            maxLength={20}
            value={nickname}
            onChange={(event) => setNickname(event.target.value)}
            required
          />
          <p className="page__lead">Use só o primeiro nome ou um apelido. Não use sobrenome nem dados pessoais.</p>
        </div>

        <label className="lgpd-consent-label">
          <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
          <span>{kind === "adulto" ? CHAT_CONSENT_ADULT : CHAT_CONSENT_GUARDIAN}</span>
        </label>

        {error && (
          <p className="notice" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="btn btn--primary" disabled={busy}>
          Enviar pedido
        </button>
      </form>
    </section>
  );
};
