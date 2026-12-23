import React, { useEffect, useState } from "react";
import { useAuth } from "../lib/authContext";
import { fetchChatMembers, reviewChatMember } from "../lib/chat";
import type { ChatMember, ChatMemberStatus } from "../lib/chat";
import "./ChatPage.css";

const FILTERS: { value: ChatMemberStatus; label: string }[] = [
  { value: "pendente", label: "Pendentes" },
  { value: "aprovado", label: "Aprovados" },
  { value: "recusado", label: "Recusados" },
  { value: "banido", label: "Bloqueados" },
];

/** Equipe (professores e administrador): aprova, recusa ou bloqueia participantes do chat. */
export const ChatRequests: React.FC = () => {
  const { ready, user, profile, signInWithGoogle } = useAuth();
  const isStaff = profile?.role === "admin" || profile?.role === "professor";
  const uid = user?.uid ?? "";

  const [members, setMembers] = useState<ChatMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<ChatMemberStatus>("pendente");

  useEffect(() => {
    if (!isStaff) return;
    let cancelled = false;
    fetchChatMembers()
      .then((list) => {
        if (cancelled) return;
        setMembers(list);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setError("Não foi possível carregar os pedidos. Confira se as regras novas foram publicadas.");
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isStaff]);

  const review = async (member: ChatMember, status: ChatMemberStatus) => {
    setBusy(true);
    setError("");
    try {
      await reviewChatMember(member.uid, status, uid);
      setMembers(await fetchChatMembers());
    } catch {
      setError("Não foi possível salvar a alteração. Confira se as regras novas foram publicadas.");
    } finally {
      setBusy(false);
    }
  };

  if (!ready) {
    return (
      <section className="container page">
        <h1>Participantes do chat</h1>
        <p>Carregando…</p>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="container page">
        <h1>Participantes do chat</h1>
        <p className="notice">Entre com o Google para gerenciar os participantes.</p>
        <button type="button" className="btn btn--primary" onClick={() => void signInWithGoogle()}>
          Entrar com Google
        </button>
      </section>
    );
  }

  if (!isStaff) {
    return (
      <section className="container page">
        <h1>Participantes do chat</h1>
        <p className="notice">Só professores e o administrador podem gerenciar os participantes.</p>
      </section>
    );
  }

  const visible = members.filter((member) => member.status === filter);
  const count = (status: ChatMemberStatus) => members.filter((member) => member.status === status).length;

  return (
    <section className="container page">
      <h1>Participantes do chat</h1>
      <p className="page__lead">
        Confira se o nome do aluno(a) é de alguém da academia e se, no caso de menor, o titular da conta é o
        responsável. Na dúvida, fale com a família antes de aprovar.
      </p>

      <div className="segmented" role="group" aria-label="Filtrar por situação">
        {FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            className={`segmented__item${filter === item.value ? " is-active" : ""}`}
            aria-pressed={filter === item.value}
            onClick={() => setFilter(item.value)}
          >
            {item.label} ({count(item.value)})
          </button>
        ))}
      </div>

      {error && (
        <p className="notice" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p>Carregando pedidos…</p>
      ) : visible.length === 0 ? (
        <p className="notice">Nenhum pedido nesta lista.</p>
      ) : (
        <ul className="chat__requests">
          {visible.map((member) => (
            <li key={member.uid} className="chat__request">
              <p>
                <strong>{member.nickname}</strong>{" "}
                <span className="chip">
                  {member.kind === "adulto" ? "Adulto" : "Menor, com responsável"}
                </span>
              </p>
              <p>
                {member.kind === "adulto" ? "Nome" : "Responsável"}: {member.fullName}
              </p>
              <p>
                {member.kind === "adulto" ? "Aluno(a)" : "Menor"}: {member.studentName}
              </p>
              {member.requestedAt && (
                <p className="page__lead">Pedido em {member.requestedAt.toLocaleString("pt-BR")}</p>
              )}
              <div className="chat__actions">
                {member.status !== "aprovado" && (
                  <button
                    type="button"
                    className="btn btn--primary btn--sm"
                    disabled={busy}
                    onClick={() => void review(member, "aprovado")}
                  >
                    Aprovar
                  </button>
                )}
                {member.status === "pendente" && (
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    disabled={busy}
                    onClick={() => void review(member, "recusado")}
                  >
                    Recusar
                  </button>
                )}
                {member.status !== "banido" && (
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    disabled={busy}
                    onClick={() => void review(member, "banido")}
                  >
                    Bloquear
                  </button>
                )}
                {(member.status === "aprovado" || member.status === "banido") && (
                  <button
                    type="button"
                    className="link-btn"
                    disabled={busy}
                    onClick={() => void review(member, "pendente")}
                  >
                    Voltar para pendente
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
