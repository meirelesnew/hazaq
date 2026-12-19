import React, { useState } from "react";
import type { FormEvent } from "react";
import type { AchievementType, Placement } from "../types/aluno";
import { CLASS_GROUPS, UNITS } from "../lib/athletes";
import type {
  AthleteFormValues,
  CompetitionInput,
  CourseInput,
  MilestoneInput,
} from "../lib/athletes";
import { currentMonth } from "../lib/training";
import { BELTS, beltOptionLabel, clampStripes, maxStripes, stripesText } from "../lib/belts";
import { BeltBadge } from "./BeltBadge";
import { CONSENT_TEXT_ADULT, CONSENT_TEXT_GUARDIAN } from "../lib/consent";
import { PhotoPicker } from "./PhotoPicker";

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
  { value: "graduacao", label: "Graduação (troca de faixa ou grau)" },
  { value: "marco", label: "Marco de evolução" },
];

const PLACEMENTS: { value: Placement; label: string }[] = [
  { value: "ouro", label: "🥇 1º lugar (ouro)" },
  { value: "prata", label: "🥈 2º lugar (prata)" },
  { value: "bronze", label: "🥉 3º lugar (bronze)" },
  { value: "participacao", label: "Participação" },
];

const MAX_MILESTONES = 8;
const MAX_COMPETITIONS = 12;
const MAX_COURSES = 8;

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
              { id: newId(), period: "", type: "graduacao", title: "", description: "" },
            ],
          }
    );

  const setBelt = (belt: string) =>
    setValues((previous) => ({
      ...previous,
      belt,
      stripes: clampStripes(belt, previous.stripes),
    }));

  const updateCompetition = (id: string, patch: Partial<CompetitionInput>) =>
    setValues((previous) => ({
      ...previous,
      competitions: previous.competitions.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));

  const addCompetition = () =>
    setValues((previous) =>
      previous.competitions.length >= MAX_COMPETITIONS
        ? previous
        : {
            ...previous,
            competitions: [
              ...previous.competitions,
              { id: newId(), year: "", name: "", category: "", placement: "participacao" },
            ],
          }
    );

  const removeCompetition = (id: string) =>
    setValues((previous) => ({
      ...previous,
      competitions: previous.competitions.filter((c) => c.id !== id),
    }));

  const updateCourse = (id: string, patch: Partial<CourseInput>) =>
    setValues((previous) => ({
      ...previous,
      courses: previous.courses.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));

  const addCourse = () =>
    setValues((previous) =>
      previous.courses.length >= MAX_COURSES
        ? previous
        : {
            ...previous,
            courses: [...previous.courses, { id: newId(), year: "", title: "" }],
          }
    );

  const removeCourse = (id: string) =>
    setValues((previous) => ({
      ...previous,
      courses: previous.courses.filter((c) => c.id !== id),
    }));

  const removeMilestone = (id: string) =>
    setValues((previous) => ({
      ...previous,
      milestones: previous.milestones.filter((m) => m.id !== id),
    }));

  const photoConsentMissing = values.photoDataUrl !== "" && !values.photoConsent;
  const PHOTO_CONSENT_ERROR =
    "Para usar a foto, marque a autorização da foto. Ou remova a foto para usar as iniciais.";

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (photoConsentMissing) {
      setLocalError(PHOTO_CONSENT_ERROR);
      return;
    }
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
    if (photoConsentMissing) {
      setLocalError(PHOTO_CONSENT_ERROR);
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
              onChange={(e) => setBelt(e.target.value)}
            >
              {BELTS.map((belt) => (
                <option key={belt} value={belt}>
                  {beltOptionLabel(belt)}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            Graus (listras) na faixa
            <select
              className="input"
              value={values.stripes}
              onChange={(e) => set("stripes", Number(e.target.value))}
            >
              {Array.from({ length: maxStripes(values.belt) + 1 }, (_, count) => (
                <option key={count} value={count}>
                  {count === 0 ? "Sem graus" : stripesText(count)}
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

        <label className="field">
          Estilo de jogo e pontos fortes, ex.: guarda preferida (opcional)
          <textarea
            className="input textarea"
            value={values.playStyle}
            onChange={(e) => set("playStyle", e.target.value)}
            maxLength={300}
          />
        </label>
      </fieldset>

      <div className="belt-preview">
        <BeltBadge belt={values.belt} stripes={values.stripes} size="lg" />
      </div>

      <fieldset className="fieldset">
        <legend>Graduações e marcos (opcional)</legend>
        {values.milestones.length === 0 && (
          <p className="page__lead">Nenhuma graduação ou marco adicionado ainda.</p>
        )}
        {values.milestones.map((milestone, index) => (
          <div key={milestone.id} className="milestone-row">
            <p className="milestone-row__title">Item {index + 1}</p>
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
                  {[
                    ...MILESTONE_TYPES,
                    ...(milestone.type === "campeonato"
                      ? [{ value: "campeonato" as AchievementType, label: "Campeonato (formato antigo)" }]
                      : []),
                  ].map((item) => (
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
              Remover este item
            </button>
          </div>
        ))}
        {values.milestones.length < MAX_MILESTONES && (
          <div>
            <button type="button" className="btn btn--ghost btn--sm" onClick={addMilestone}>
              Adicionar graduação ou marco
            </button>
          </div>
        )}
      </fieldset>

      <fieldset className="fieldset">
        <legend>Competições (opcional)</legend>
        {values.competitions.length === 0 && (
          <p className="page__lead">Nenhuma competição adicionada ainda.</p>
        )}
        {values.competitions.map((competition, index) => (
          <div key={competition.id} className="milestone-row">
            <p className="milestone-row__title">Competição {index + 1}</p>
            <div className="form__row">
              <label className="field">
                Ano
                <input
                  className="input"
                  type="text"
                  inputMode="numeric"
                  value={competition.year}
                  maxLength={10}
                  onChange={(e) => updateCompetition(competition.id, { year: e.target.value })}
                />
              </label>
              <label className="field">
                Resultado
                <select
                  className="input"
                  value={competition.placement}
                  onChange={(e) =>
                    updateCompetition(competition.id, { placement: e.target.value as Placement })
                  }
                >
                  {PLACEMENTS.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label className="field">
              Nome do campeonato
              <input
                className="input"
                type="text"
                value={competition.name}
                maxLength={100}
                onChange={(e) => updateCompetition(competition.id, { name: e.target.value })}
              />
            </label>
            <label className="field">
              Categoria (opcional)
              <input
                className="input"
                type="text"
                value={competition.category}
                maxLength={60}
                onChange={(e) => updateCompetition(competition.id, { category: e.target.value })}
              />
            </label>
            <button
              type="button"
              className="link-btn"
              onClick={() => removeCompetition(competition.id)}
            >
              Remover esta competição
            </button>
          </div>
        ))}
        {values.competitions.length < MAX_COMPETITIONS && (
          <div>
            <button type="button" className="btn btn--ghost btn--sm" onClick={addCompetition}>
              Adicionar competição
            </button>
          </div>
        )}
      </fieldset>

      <fieldset className="fieldset">
        <legend>Cursos e seminários (opcional)</legend>
        {values.courses.length === 0 && (
          <p className="page__lead">Nenhum curso ou seminário adicionado ainda.</p>
        )}
        {values.courses.map((course, index) => (
          <div key={course.id} className="milestone-row">
            <p className="milestone-row__title">Curso {index + 1}</p>
            <div className="form__row">
              <label className="field">
                Ano
                <input
                  className="input"
                  type="text"
                  inputMode="numeric"
                  value={course.year}
                  maxLength={10}
                  onChange={(e) => updateCourse(course.id, { year: e.target.value })}
                />
              </label>
            </div>
            <label className="field">
              Nome do curso ou seminário
              <input
                className="input"
                type="text"
                value={course.title}
                maxLength={100}
                onChange={(e) => updateCourse(course.id, { title: e.target.value })}
              />
            </label>
            <button type="button" className="link-btn" onClick={() => removeCourse(course.id)}>
              Remover este curso
            </button>
          </div>
        ))}
        {values.courses.length < MAX_COURSES && (
          <div>
            <button type="button" className="btn btn--ghost btn--sm" onClick={addCourse}>
              Adicionar curso ou seminário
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
      </fieldset>

      <fieldset className="fieldset">
        <legend>Foto de perfil (opcional)</legend>
        <PhotoPicker
          photoDataUrl={values.photoDataUrl}
          photoConsent={values.photoConsent}
          isMinor={values.isMinor}
          disabled={busy}
          onPhotoChange={(photo) =>
            setValues((previous) => ({
              ...previous,
              photoDataUrl: photo,
              photoConsent: photo === "" ? false : previous.photoConsent,
            }))
          }
          onConsentChange={(accepted) => set("photoConsent", accepted)}
        />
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
