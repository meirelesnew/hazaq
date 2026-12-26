import React from "react";
import { TURMAS, UNIT_SCHEDULES } from "../data/horarios";

export const UnitSchedules: React.FC = () => (
  <section className="container page unit-schedules">
    <header className="page__head">
      <p className="schedule-eyebrow">Oficina da Luta + HAZÁQ</p>
      <h1>Horários e modalidades</h1>
      <p className="page__lead">
        Confira a grade de cada unidade. Consulte a equipe para confirmar vagas e eventuais alterações.
      </p>
      <p className="page__lead">
        Turmas:{" "}
        {TURMAS.map((turma) => (turma.idades ? `${turma.nome} (${turma.idades})` : turma.nome)).join(", ")}.
      </p>
    </header>
    {UNIT_SCHEDULES.map((unit) => (
      <article className="schedule-unit" key={unit.name}>
        <header>
          <p className="schedule-eyebrow">Oficina da Luta</p>
          <h2>Unidade {unit.name}</h2>
          <p>{unit.address}</p>
          {unit.slug && (
            <p>
              <a href={`${import.meta.env.BASE_URL}${unit.slug}.html`}>Página da unidade {unit.name}</a>
            </p>
          )}
        </header>
        {unit.schedule.map((day) => (
          <section className="schedule-day" key={day.day}>
            <h3>{day.day}</h3>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Horário</th>
                    <th>Modalidade</th>
                    <th>Turma</th>
                  </tr>
                </thead>
                <tbody>
                  {day.rows.map((row, i) => (
                    <tr key={`${row.time}-${i}`}>
                      <td>{row.time}</td>
                      <td>{row.activity}</td>
                      <td>{row.classGroup}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}
        {unit.plans && (
          <section className="schedule-plans">
            <h3>Planos mensais</h3>
            <ul>
              {unit.plans.map((p) => (
                <li key={p.name}>
                  <span>
                    {p.name}
                    {p.note ? ` — ${p.note}` : ""}
                  </span>
                  <strong>{p.price}</strong>
                </li>
              ))}
            </ul>
          </section>
        )}
        {unit.contact && (
          <p className="schedule-contact">
            Contato:{" "}
            <a href={`https://wa.me/55${unit.contact.replace(/\D/g, "")}`}>
              {unit.contact}
            </a>{" "}
            · Instagram{" "}
            <a
              href={`https://instagram.com/${unit.instagram}`}
              target="_blank"
              rel="noreferrer"
            >
              @{unit.instagram}
            </a>
          </p>
        )}
      </article>
    ))}
    <p className="notice">
      Horários e valores conforme material fornecido pela equipe. Confirme antes de se deslocar ou contratar.
    </p>
  </section>
);