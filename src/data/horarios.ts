export type ScheduleRow = { time: string; activity: string; classGroup: string };
export type DaySchedule = { day: string; rows: ScheduleRow[] };
export type Plan = { name: string; price: string; note?: string };
export type UnitSchedule = { slug?: string; name: string; address: string; schedule: DaySchedule[]; plans?: Plan[]; contact?: string; instagram?: string };

// Os valores são os mesmos nas duas unidades (informado pela academia em 25/12/2026).
export const PLANOS_PADRAO: Plan[] = [
  { name: "1 modalidade", price: "R$ 100,00/mês" },
  { name: "2 modalidades", price: "R$ 150,00/mês" },
  { name: "Treino livre", price: "R$ 200,00/mês", note: "Todos os horários e modalidades" },
  { name: "Matrícula", price: "R$ 50,00" },
];

// Faixas de idade das turmas de Jiu-Jitsu (informado pela academia em 25/12/2026).
export const TURMAS: { nome: string; idades?: string }[] = [
  { nome: "Kids 1", idades: "4 a 7 anos" },
  { nome: "Kids 2", idades: "8 a 12 anos" },
  { nome: "Juvenil", idades: "13 a 16 anos" },
  { nome: "Adulto" },
];

// Equipe que aparece nas páginas de SEO.
export const EQUIPE: { nome: string; funcao: string; detalhe?: string }[] = [
  { nome: "Ezequiel", funcao: "Mestre", detalhe: "equipe HAZÁQ" },
  { nome: "Antônio César", funcao: "Professor", detalhe: "Oficina da Luta" },
  { nome: "Amanda", funcao: "Instrutora" },
  { nome: "Fagundes", funcao: "Instrutor" },
];

// Páginas de SEO por modalidade (o texto de cada uma fica em scripts/paginas-seo.ts).
export const MODALIDADES_SEO: { slug: string; nome: string }[] = [
  { slug: "jiu-jitsu-duque-de-caxias", nome: "Jiu-Jitsu" },
  { slug: "grappling-no-gi-duque-de-caxias", nome: "Grappling (No-Gi)" },
  { slug: "muay-thai-duque-de-caxias", nome: "Muay Thai" },
];

export const UNIT_SCHEDULES: UnitSchedule[] = [
 { slug:"jiu-jitsu-campos-eliseos", name:"Campos Elíseos", plans: PLANOS_PADRAO, address:"Rua Natal, 23 - Vila Actura, Campos Elíseos, Duque de Caxias - RJ", contact:"(21) 97925-0406", instagram:"oficinadaluta_rj", schedule:[
  {day:"Segunda-feira",rows:[{time:"16:00–17:00",activity:"Jiu-Jitsu",classGroup:"Kids 2, Juvenil e Adulto"},{time:"18:00–19:00",activity:"Jiu-Jitsu",classGroup:"Kids 1"},{time:"19:30–20:30",activity:"Jiu-Jitsu",classGroup:"Kids 2"},{time:"20:30–22:00",activity:"Jiu-Jitsu",classGroup:"Juvenil e Adulto"}]},
  {day:"Terça-feira",rows:[{time:"08:00–09:00",activity:"Jump",classGroup:"Todas as idades"},{time:"19:30–20:40",activity:"Muay Thai",classGroup:"Todas as idades"},{time:"20:40–22:00",activity:"Muay Thai",classGroup:"Todas as idades"}]},
  {day:"Quarta-feira",rows:[{time:"08:00–09:00",activity:"Funcional",classGroup:"Todas as idades"},{time:"09:00–10:00",activity:"Dança",classGroup:"Todas as idades"},{time:"10:00–11:30",activity:"Jiu-Jitsu",classGroup:"Kids 2, Juvenil e Adulto"},{time:"16:00–17:00",activity:"Jiu-Jitsu",classGroup:"Kids 2, Juvenil e Adulto"},{time:"18:00–19:00",activity:"Jiu-Jitsu",classGroup:"Kids 1"},{time:"19:30–20:30",activity:"Jiu-Jitsu",classGroup:"Kids 2"},{time:"20:30–22:00",activity:"Jiu-Jitsu",classGroup:"Juvenil e Adulto"}]},
  {day:"Quinta-feira",rows:[{time:"08:00–09:00",activity:"Jump",classGroup:"Todas as idades"},{time:"19:30–20:40",activity:"Muay Thai",classGroup:"Todas as idades"},{time:"20:40–22:00",activity:"Muay Thai",classGroup:"Todas as idades"}]},
  {day:"Sexta-feira",rows:[{time:"08:00–09:00",activity:"Funcional",classGroup:"Todas as idades"},{time:"09:00–10:00",activity:"Dança",classGroup:"Todas as idades"},{time:"10:00–11:00",activity:"Jiu-Jitsu",classGroup:"Kids 2, Juvenil e Adulto"},{time:"18:00–19:00",activity:"Jiu-Jitsu",classGroup:"Kids 1"},{time:"19:30–20:30",activity:"Jiu-Jitsu",classGroup:"Kids 2"},{time:"20:30–22:00",activity:"No-Gi",classGroup:"Juvenil e Adulto"}]}
 ]},
 { slug:"jiu-jitsu-jardim-primavera", name:"Jardim Primavera", address:"Rua Agostinho de Oliveira, 609 (antiga Rua 2) - Jardim Primavera, Duque de Caxias - RJ (ao lado da Papelaria Fofão)", schedule:[
  {day:"Segunda-feira",rows:[{time:"18:00–19:00",activity:"Jiu-Jitsu com Kimono",classGroup:"Kids 1 e 2"},{time:"20:40–22:00",activity:"Jiu-Jitsu com Kimono",classGroup:"Juvenil e Adulto"}]},
  {day:"Terça-feira",rows:[{time:"06:00–07:00",activity:"Jiu-Jitsu com Kimono",classGroup:"Todas as idades"},{time:"14:00–16:00",activity:"Grappling (No-Gi)",classGroup:"Todas as idades"},{time:"18:00–19:00",activity:"Grappling (No-Gi)",classGroup:"Kids 1 e 2"},{time:"20:00–22:00",activity:"Grappling (No-Gi)",classGroup:"Juvenil e Adulto"}]},
  {day:"Quarta-feira",rows:[{time:"18:00–19:00",activity:"Jiu-Jitsu com Kimono",classGroup:"Kids 1 e 2"},{time:"20:40–22:00",activity:"Jiu-Jitsu com Kimono",classGroup:"Juvenil e Adulto"}]},
  {day:"Quinta-feira",rows:[{time:"06:00–07:00",activity:"Jiu-Jitsu com Kimono",classGroup:"Todas as idades"},{time:"14:00–16:00",activity:"Grappling (No-Gi)",classGroup:"Todas as idades"},{time:"18:00–19:00",activity:"Grappling (No-Gi)",classGroup:"Kids 1 e 2"},{time:"20:00–22:00",activity:"Grappling (No-Gi)",classGroup:"Juvenil e Adulto"}]}
 ], plans: PLANOS_PADRAO}
];
