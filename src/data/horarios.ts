// Dados transcritos dos cartazes enviados pelo responsável da equipe.
// Confirmação recebida: horários e preços estão atualizados (2026-12-10).
export type ScheduleRow = { time: string; activity: string; classGroup: string };
export type DaySchedule = { day: string; rows: ScheduleRow[] };
export type UnitSchedule = {
  name: string;
  brand: string;
  address: string;
  schedule: DaySchedule[];
  plans?: { name: string; price: string; note?: string }[];
  contact?: string;
  instagram?: string;
};

export const UNIT_SCHEDULES: UnitSchedule[] = [
  {
    name: "Campos Elíseos", brand: "Oficina da Luta", address: "Campos Elíseos, Duque de Caxias - RJ",
    schedule: [
      { day: "Segunda", rows: [
        { time: "16:00–17:00", activity: "Jiu-Jitsu", classGroup: "Kids 2, Juvenil e Adulto" },
        { time: "18:00–19:00", activity: "Jiu-Jitsu", classGroup: "Kids 1" },
        { time: "19:30–20:30", activity: "Jiu-Jitsu", classGroup: "Kids 2" },
        { time: "20:30–22:00", activity: "Jiu-Jitsu", classGroup: "Juvenil e Adulto" },
      ]},
      { day: "Terça", rows: [
        { time: "08:00–09:00", activity: "Jump", classGroup: "Todas as idades" },
        { time: "19:30–20:40", activity: "Muay Thai", classGroup: "Todas as idades" },
        { time: "20:40–22:00", activity: "Muay Thai", classGroup: "Todas as idades" },
      ]},
      { day: "Quarta", rows: [
        { time: "08:00–09:00", activity: "Funcional", classGroup: "Todas as idades" },
        { time: "09:00–10:00", activity: "Dança", classGroup: "Todas as idades" },
        { time: "10:00–11:30", activity: "Jiu-Jitsu", classGroup: "Kids 2, Juvenil e Adulto" },
        { time: "16:00–17:00", activity: "Jiu-Jitsu", classGroup: "Kids 2, Juvenil e Adulto" },
        { time: "18:00–19:00", activity: "Jiu-Jitsu", classGroup: "Kids 1" },
        { time: "19:30–20:30", activity: "Jiu-Jitsu", classGroup: "Kids 2" },
        { time: "20:30–22:00", activity: "Jiu-Jitsu", classGroup: "Juvenil e Adulto" },
      ]},
      { day: "Quinta", rows: [
        { time: "08:00–09:00", activity: "Jump", classGroup: "Todas as idades" },
        { time: "19:30–20:40", activity: "Muay Thai", classGroup: "Todas as idades" },
        { time: "20:40–22:00", activity: "Muay Thai", classGroup: "Todas as idades" },
      ]},
      { day: "Sexta", rows: [
        { time: "08:00–09:00", activity: "Funcional", classGroup: "Todas as idades" },
        { time: "09:00–10:00", activity: "Dança", classGroup: "Todas as idades" },
        { time: "10:00–11:00", activity: "Jiu-Jitsu", classGroup: "Kids 2, Juvenil e Adulto" },
        { time: "18:00–19:00", activity: "Jiu-Jitsu", classGroup: "Kids 1" },
        { time: "19:30–20:30", activity: "Jiu-Jitsu", classGroup: "Kids 2" },
        { time: "20:30–22:00", activity: "No-Gi", classGroup: "Juvenil e Adulto" },
      ]},
    ],
    contact: "(21) 97925-0406", instagram: "oficinadaluta_rj",
  },
  {
    name: "Jardim Primavera", brand: "Oficina da Luta", address: "Ao lado da Papelaria Fofão, Duque de Caxias - RJ",
    schedule: [
      { day: "Segunda", rows: [
        { time: "18:00–19:00", activity: "Jiu-Jitsu com Kimono", classGroup: "Kids 1 e 2" },
        { time: "20:40–22:00", activity: "Jiu-Jitsu com Kimono", classGroup: "Juvenil e Adulto" },
      ]},
      { day: "Terça", rows: [
        { time: "06:00–07:00", activity: "Jiu-Jitsu com Kimono", classGroup: "Todas as idades" },
        { time: "14:00–16:00", activity: "Grappling (No-Gi)", classGroup: "Todas as idades" },
        { time: "18:00–19:00", activity: "Grappling (No-Gi)", classGroup: "Kids 1 e 2" },
        { time: "20:00–22:00", activity: "Grappling (No-Gi)", classGroup: "Juvenil e Adulto" },
      ]},
      { day: "Quarta", rows: [
        { time: "18:00–19:00", activity: "Jiu-Jitsu com Kimono", classGroup: "Kids 1 e 2" },
        { time: "20:40–22:00", activity: "Jiu-Jitsu com Kimono", classGroup: "Juvenil e Adulto" },
      ]},
      { day: "Quinta", rows: [
        { time: "06:00–07:00", activity: "Jiu-Jitsu com Kimono", classGroup: "Todas as idades" },
        { time: "14:00–16:00", activity: "Grappling (No-Gi)", classGroup: "Todas as idades" },
        { time: "18:00–19:00", activity: "Grappling (No-Gi)", classGroup: "Kids 1 e 2" },
        { time: "20:00–22:00", activity: "Grappling (No-Gi)", classGroup: "Juvenil e Adulto" },
      ]},
    ],
    plans: [
      { name: "1 modalidade", price: "R$ 100,00/mês" },
      { name: "2 modalidades", price: "R$ 150,00/mês" },
      { name: "Treino livre", price: "R$ 200,00/mês", note: "Todos os horários e modalidades" },
      { name: "Matrícula", price: "R$ 50,00" },
    ],
  },
];
