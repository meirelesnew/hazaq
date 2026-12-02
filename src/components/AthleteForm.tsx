import React, { useState } from "react";
import type { FormEvent } from "react";
import type { AchievementType } from "../types/aluno";
import { CLASS_GROUPS, UNITS } from "../lib/athletes";
import type { AthleteFormValues, MilestoneInput } from "../lib/athletes";
import { BELTS, currentMonth } from "../lib/training";
import { CONSENT_TEXT_ADULT, CONSENT_TEXT_GUARDIAN } from "../lib/consent";

interface AthleteFormProps {
  initial: AthleteFormValues;
  /** Em edição, o tipo (adulto/menor) não muda. */
  lockMinor: boolean;
  /** Perfil publicado que será reanalisado ao salvar. */
  editingPublished: boolean;
  busy: boolean;
  error: string;
  onSubmit: (values: AthleteFormValues, submitForReview: boolean) => void;
  onCancel: () => void;
}

const MILESTONE_TYPES: { value: AchievementType; label: string }[] = [
  { value: "graduacao", label: "Graduação" },
  { value: "campeonato", label: "Campeonato" },
  { value: "marco", label: "Marco de evolução" },
];

const MAX_MILESTONES = 8;

function newId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);
}

export const AthleteForm: React.FC<AthleteFormProps> = ({
  initial,
  lockMinor,
  editingPublished,
  busy,
  error,
  onSubmit,
  onCancel,
}) => {
  const [values, setValues] = useState<AthleteFormValues>(initial);
  const [localError, setLocalError] = useState("");

  const set = <K extends keyof AthleteFormValues>(key: K, value: AthleteFormValues[K]) =>
    setValues((previous) => ({ ...previous, [key]: value }));

  const setMinor = (isMinor: boolean) =>
    setValues((previous) => ({
      ...previous,
      isMinor,
      classGroup: isMinor ? "Infantojuvenil" : "Adulto",
    }));

  const updateMilestone = (id: string, patch: Partial<MilestoneInput>) =>
    setValues((previous) => ({
      ...previous,
      milestones: previous.milestones.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }));

  const addMilestone = () =>
    setValues((previous) =>
      previous.milestones.length >= MAX_MILESTONES
        ? previous
        : {
            ...previous,
            milestones: [
              ...previous.milestones,
              { id: newId(), period: "", type: "campeonato", title: "", description: "" },
            ],
          }
    );

  const removeMilestone = (id: string) =>
    setValues((previous) => ({
      ...previous,
      milestones: previous.milestones.filter((m) => m.id !== id),
    }));

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setLocalError("");
    onSubmit(values, true);
  };

  const handleDraft = () => {
    if (values.displayNameOrNickname.trim().length < 2) {
      setLocalError("Informe o nome ou apelido (mínimo 2 letras) para salvar o rascunho.");
      return;
    }
    if (values.contact.trim().length < 8) {
      setLocalError("Informe um WhatsApp ou e-mail de contato para salvar o rascunho.");
      return;
    }
    if (values.isMinor && values.guardianName.trim().length < 2) {
      setLocalError("Informe o nome completo do responsável legal para salvar o rascunho.");
      return;
    }
    setLocalError("");
    onSubmit(values, false);
  };

  const shownError = localError || error;

  return (
    <form className="form form--wide" onSubmit={handleSubmit}>
      {editingPublished && (
        <p className="notice">
          Este perfil está publicado. Ao salvar, ele sai do site até o professor aprovar de novo.
        </p>
      )}

      <fieldset className="fieldset">
        <legend>Quem é o atleta?</legend>
        <label className="check">
          <input
            type="radio"
            name="tipo"
            checked={!values.isMinor}
            disabled={lockMinor}
            onChange={() => setMinor(false)}
          />
          <span>Sou eu (maior de 18 anos)</span>
        </label>
        <label className="check">
          <input
            type="radio"
            name="tipo"
            checked={values.isMinor}
            disabled={lockMinor}
            onChange={() => setMinor(true)}
          />
          <span>É meu filho ou dependente (menor de idade); eu sou o responsável legal</span>
        </label>
      </fieldset>

      <fieldset className="fieldset">
        <legend>Dados do perfil público</legend>
        <p className="notice">
          Não escreva dados de saúde, lesões, medidas, escola, endereço, telefone nem informações
          sobre outras pessoas. O professor revisa tudo antes de publicar.
        </p>

        <label className="field">
          Nome ou apelido que vai aparecer no site
          <input
            className="input"
            type="text"
            value={values.displayNameOrNickname}
            onChange={(e) => set("displayNameOrNickname", e.target.value)}
            required
            minLength={2}
            maxLength={60}
          />
        </label>

        <div className="form__row">
          <label className="field">
            Unidade
            <select
              className="input"
              value={values.unitName}
              onChange={(e) => set("unitName", e.target.value)}
            >
              {UNITS.map((unit) => (
                <option key={unit} value={unit}>
                  {unit}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            Turma
            <select
              className="input"
              value={values.classGroup}
              onChange={(e) => set("classGroup", e.target.value)}
            >
              {CLASS_GROUPS.map((group) => (
                <option key={group} value={group}>
                  {group}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="form__row">
          <label className="field">
            Faixa atual (o professor confirma)
            <select
              className="input"
              value={values.belt}
              onChange={(e) => set("belt", e.target.value)}
            >
              {BELTS.map((belt) => (
                <option key={belt} value={belt}>
                  {belt}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            Treina desde (mês e ano)
            <input
              className="input"
              type="month"
              value={values.trainingStartDate}
              max={currentMonth()}
              onChange={(e) => set("trainingStartDate", e.target.value)}
              required
              pattern="[0-9]{4}-[0-9]{2}"
            />
          </label>
        </div>

        <label className="field">
          Objetivo ao começar
          <textarea
            className="input textarea"
            value={values.initialGoal}
            onChange={(e) => set("initialGoal", e.target.value)}
            required
            maxLength={300}
          />
        </label>

        <label className="field">
          Motivação para começar
          <textarea
            className="input textarea"
            value={values.motivationToStart}
            onChange={(e) => set("motivationToStart", e.target.value)}
            required
            maxLength={600}
          />
        </label>

        <label className="field">
          Como era antes do jiu-jitsu (opcional)
          <textarea
            className="input textarea"
            value={values.storyBeforeAcademy}
            onChange={(e) => set("storyBeforeAcademy", e.target.value)}
            maxLength={1200}
          />
        </label>

        <label className="field">
          Principais desafios (opcional)
          <textarea
            className="input textarea"
            value={values.mainChallenges}
            onChange={(e) => set("mainChallenges", e.target.value)}
            maxLength={600}
          />
        </label>

        <label className="field">
          Próximos objetivos
          <textarea
            className="input textarea"
            value={values.nextGoals}
            onChange={(e) => set("nextGoals", e.target.value)}
            required
            maxLength={300}
          />
        </label>

        <label className="field">
          Depoimento do atleta (opcional)
          <textarea
            className="input textarea"
            value={values.studentTestimonial}
            onChange={(e) => set("studentTestimonial", e.target.value)}
            maxLength={500}
          />
        </label>
      </fieldset>

      <fieldset className="fieldset">
        <legend>Conquistas e graduações (opcional)</legend>
        {values.milestones.length === 0 && (
          <p className="page__lead">Nenhuma conquista adicionada ainda.</p>
        )}
        {values.milestones.map((milestone, index) => (
          <div key={milestone.id} className="milestone-row">
            <p className="milestone-row__title">Conquista {index + 1}</p>
            <div className="form__row">
              <label className="field">
                Tipo
                <select
                  className="input"
                  value={milestone.type}
                  onChange={(e) =>
                    updateMilestone(milestone.id, { type: e.target.value as AchievementType })
                  }
                >
                  {MILESTONE_TYPES.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                Quando (ex.: Mar/2026)
                <input
                  className="input"
                  type="text"
                  value={milestone.period}
                  maxLength={30}
                  onChange={(e) => updateMilestone(milestone.id, { period: e.target.value })}
                />
              </label>
            </div>
            <label className="field">
              Título
              <input
                className="input"
                type="text"
                value={milestone.title}
                maxLength={100}
                onChange={(e) => updateMilestone(milestone.id, { title: e.target.value })}
              />
            </label>
            <label className="field">
              Detalhes (opcional)
              <input
                className="input"
                type="text"
                value={milestone.description}
                maxLength={300}
                onChange={(e) => updateMilestone(milestone.id, { description: e.target.value })}
              />
            </label>
            <button
              type="button"
              className="link-btn"
              onClick={() => removeMilestone(milestone.id)}
            >
              Remover esta conquista
            </button>
          </div>
        ))}
        {values.milestones.length < MAX_MILESTONES && (
          <div>
            <button type="button" className="btn btn--ghost btn--sm" onClick={addMilestone}>
              Adicionar conquista
            </button>
          </div>
        )}
      </fieldset>

      <fieldset className="fieldset">
        <legend>Contato (privado, só a equipe vê)</legend>
        {values.isMinor && (
          <label className="field">
            Nome completo do responsável legal
            <input
              className="input"
              type="text"
              value={values.guardianName}
              onChange={(e) => set("guardianName", e.target.value)}
              required
              minLength={2}
              maxLength={80}
            />
          </label>
        )}
        <label className="field">
          WhatsApp ou e-mail {values.isMinor ? "do responsável" : "para a equipe falar com você"}
          <input
            className="input"
            type="text"
            value={values.contact}
            onChange={(e) => set("contact", e.target.value)}
            required
            minLength={8}
            maxLength={100}
          />
        </label>
        <p className="page__lead">
          Foto: por enquanto o perfil usa um avatar com as iniciais. A foto entra em uma próxima
          etapa.
        </p>
      </fieldset>

      <div className="lgpd-consent-box">
        <label className="lgpd-consent-label">
          <input
            type="checkbox"
            checked={values.consentAccepted}
            onChange={(e) => set("consentAccepted", e.target.checked)}
          />
          <span>{values.isMinor ? CONSENT_TEXT_GUARDIAN : CONSENT_TEXT_ADULT}</span>
        </label>
      </div>

      {shownError && (
        <p className="notice" role="alert">
          {shownError}
        </p>
      )}

      <div className="form__actions">
        <button
          type="submit"
          className="btn btn--primary"
          disabled={busy || !values.consentAccepted}
        >
          {busy ? "Enviando…" : "Enviar para aprovação"}
        </button>
        <button type="button" className="btn btn--ghost" disabled={busy} onClick={handleDraft}>
          Salvar rascunho
        </button>
        <button type="button" className="link-btn" disabled={busy} onClick={onCancel}>
          Cancelar
        </button>
      </div>
    </form>
  );
};
