import type { Plugin } from "vite";
import { EQUIPE, MODALIDADES_SEO, PLANOS_PADRAO, TURMAS, UNIT_SCHEDULES } from "../src/data/horarios.ts";
import type { DaySchedule, UnitSchedule } from "../src/data/horarios.ts";
import { WHATSAPP_DISPLAY, WHATSAPP_NUMBER } from "../src/lib/whatsapp.ts";

/**
 * Gera, na hora do build, páginas HTML estáticas (uma por unidade) e o sitemap.
 * Os horários e endereços vêm de src/data/horarios.ts, a mesma fonte usada pelo site:
 * mudou lá, muda aqui. Cada página tem endereço próprio, então o Google consegue
 * mostrá-la como resultado separado da página inicial.
 */

// Se o endereço do site mudar (repositório novo ou domínio próprio), altere só esta linha.
const SITE_URL = "https://meirelesnew.github.io/hazaq/";
// Atualize esta data quando o conteúdo das páginas mudar (ela vai para o sitemap).
const ATUALIZADO_EM = "2026-12-26";
const GA_ID = "G-16XE855SX9";
const INSTAGRAMS = [
  "https://www.instagram.com/oficinadaluta_rj/",
  "https://www.instagram.com/hazaqc.e/",
];

const esc = (text: string): string =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const listaComE = (items: string[]): string =>
  items.length <= 1 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} e ${items[items.length - 1]}`;

const FAIXA_PRECO = "R$ 100 a R$ 200 por mês";

const turmasTexto = (): string =>
  listaComE(TURMAS.map((turma) => (turma.idades ? `${turma.nome} (${turma.idades})` : turma.nome)));

const planosTexto = (): string =>
  PLANOS_PADRAO.map((plano) => `${plano.name}: ${plano.price}${plano.note ? ` (${plano.note})` : ""}`).join("; ");

const linkWhatsapp = (mensagem: string): string =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(mensagem)}`;

interface Pergunta {
  q: string;
  a: string;
}

interface Pagina {
  url: string;
  title: string;
  description: string;
  h1: string;
  lead: string;
  mensagemWhatsapp: string;
  corpo: string;
  jsonLd: object;
}

const faq = (itens: Pergunta[]): string =>
  `<h2>Perguntas frequentes</h2>\n${itens
    .map((item) => `<details><summary>${esc(item.q)}</summary><p>${esc(item.a)}</p></details>`)
    .join("\n")}`;

const secaoPlanos = (): string =>
  `<h2>Planos e valores</h2><div class="card"><ul class="plans">${PLANOS_PADRAO.map(
    (plano) =>
      `<li><span>${esc(plano.name)}${plano.note ? ` — ${esc(plano.note)}` : ""}</span><strong>${esc(plano.price)}</strong></li>`
  ).join("")}</ul><p class="note">Os valores são os mesmos nas duas unidades. Confirme com a equipe antes de matricular.</p></div>`;

const secaoEquipe = (): string =>
  `<h2>Equipe</h2><div class="card"><ul class="team">${EQUIPE.map(
    (pessoa) =>
      `<li><strong>${esc(pessoa.funcao)} ${esc(pessoa.nome)}</strong>${pessoa.detalhe ? ` · ${esc(pessoa.detalhe)}` : ""}</li>`
  ).join("")}</ul></div>`;

const secaoTurmas = (): string =>
  `<h2>Turmas e idades</h2><div class="card"><ul class="plans">${TURMAS.map(
    (turma) =>
      `<li><span>${esc(turma.nome)}</span><strong>${esc(turma.idades ?? "adultos")}</strong></li>`
  ).join("")}</ul><p class="note">As aulas marcadas como "Todas as idades" recebem todas as faixas.</p></div>`;

function tabelaDoDia(day: DaySchedule): string {
  const linhas = day.rows
    .map(
      (row) =>
        `<tr><td>${esc(row.time)}</td><td>${esc(row.activity)}</td><td>${esc(row.classGroup)}</td></tr>`
    )
    .join("");
  return `<h3>${esc(day.day)}</h3><div class="table-wrap"><table><thead><tr><th>Horário</th><th>Modalidade</th><th>Turma</th></tr></thead><tbody>${linhas}</tbody></table></div>`;
}

const linksModalidades = (): string =>
  MODALIDADES_SEO.map((modalidade) => `<li><a href="./${modalidade.slug}.html">${esc(modalidade.nome)}</a></li>`).join("\n");

const linksUnidades = (exceto?: string): string =>
  UNIT_SCHEDULES.filter((unit) => unit.slug && unit.slug !== exceto)
    .map((unit) => `<li><a href="./${unit.slug}.html">Unidade ${esc(unit.name)}</a></li>`)
    .join("\n");

const breadcrumb = (nome: string, url: string): object => ({
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Oficina da Luta + HAZÁQ", item: SITE_URL },
    { "@type": "ListItem", position: 2, name: nome, item: url },
  ],
});

const enderecoRua = (unit: UnitSchedule): string => unit.address.replace(/, Duque de Caxias - RJ.*$/, "");

// ---------------------------------------------------------------
// Páginas das unidades
// ---------------------------------------------------------------

function atividadesDaUnidade(unit: UnitSchedule): string[] {
  return [...new Set(unit.schedule.flatMap((day) => day.rows.map((row) => row.activity)))];
}

function paginaUnidade(unit: UnitSchedule): Pagina {
  const atividades = atividadesDaUnidade(unit);
  const slug = unit.slug ?? "";
  const url = `${SITE_URL}${slug}.html`;
  const campos = unit.name === "Campos Elíseos";

  const title = campos
    ? "Jiu-Jitsu e Muay Thai em Campos Elíseos | Oficina da Luta"
    : "Jiu-Jitsu e Grappling no Jardim Primavera | Oficina da Luta";
  const description = campos
    ? "Jiu-Jitsu, No-Gi, Muay Thai, Jump, Funcional e Dança em Campos Elíseos, Duque de Caxias. Planos a partir de R$ 100/mês. Agende sua aula experimental."
    : "Jiu-Jitsu com kimono e Grappling (No-Gi) no Jardim Primavera, Duque de Caxias. Crianças, jovens e adultos. Planos a partir de R$ 100/mês. Aula experimental.";
  const lead = campos
    ? `${listaComE(atividades)} em Campos Elíseos, Duque de Caxias (RJ). Turmas Kids, Juvenil e Adulto, além de aulas para todas as idades.`
    : `${listaComE(atividades)} no Jardim Primavera, Duque de Caxias (RJ), para crianças, jovens e adultos.`;

  const mapa = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(unit.address)}`;
  const mensagem = `Olá! Quero agendar uma aula experimental na Oficina da Luta, unidade ${unit.name}.`;
  const whatsapp = linkWhatsapp(mensagem);

  const perguntas: Pergunta[] = [
    { q: `Onde fica a Oficina da Luta na unidade ${unit.name}?`, a: unit.address },
    { q: `Quais aulas existem na unidade ${unit.name}?`, a: `${listaComE(atividades)}. Veja a grade completa nesta página.` },
    {
      q: "Há turmas para crianças e adolescentes?",
      a: `Sim. As turmas são ${turmasTexto()}. As aulas marcadas como "Todas as idades" recebem todas as faixas.`,
    },
    {
      q: "Como agendo a aula experimental?",
      a: `Pelo WhatsApp ${WHATSAPP_DISPLAY} ou pelo formulário de aula experimental no site. A equipe confirma o dia e o horário com você.`,
    },
    { q: "Quanto custa treinar?", a: `${planosTexto()}. Confirme os valores com a equipe.` },
    {
      q: "Como faço a matrícula?",
      a: "Preencha a matrícula online. A academia recebe os dados e entra em contato para combinar o início das aulas.",
    },
  ];
  if (atividades.some((nome) => /no-gi|grappling/i.test(nome))) {
    perguntas.push({
      q: "Qual a diferença entre Jiu-Jitsu com kimono e No-Gi (Grappling)?",
      a: "No Jiu-Jitsu com kimono, o treino usa o kimono (gi), e as pegadas na roupa fazem parte da técnica. No No-Gi, também chamado de Grappling, o treino é sem kimono, com roupa de treino, e o ritmo costuma ser mais rápido.",
    });
  }

  const corpo = `
<h2>Endereço e contato</h2>
<div class="card">
<p><strong>${esc(unit.address)}</strong></p>
<p>WhatsApp: <a href="${whatsapp}" target="_blank" rel="noopener noreferrer">${esc(WHATSAPP_DISPLAY)}</a></p>
<p><a href="${mapa}" target="_blank" rel="noopener noreferrer">Ver no Google Maps</a></p>
</div>

<h2>Horários das aulas</h2>
${unit.schedule.map(tabelaDoDia).join("\n")}
<p class="note">Horários conforme os cartazes da unidade. Podem mudar: confirme pelo WhatsApp antes de ir.</p>
${secaoTurmas()}
${secaoPlanos()}
${secaoEquipe()}
${faq(perguntas)}

<h2>Conheça também</h2>
<ul class="links">
${linksUnidades(slug)}
${linksModalidades()}
<li><a href="./">Atletas, vídeos e novidades</a></li>
<li><a href="./matricula.html">Matrícula online</a></li>
</ul>`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SportsActivityLocation",
        name: `Oficina da Luta + HAZÁQ – ${unit.name}`,
        description,
        url,
        image: `${SITE_URL}og-image.jpg`,
        logo: `${SITE_URL}oficina-da-luta.png`,
        telephone: `+${WHATSAPP_NUMBER}`,
        sport: ["Jiu-Jitsu", "Grappling", "Muay Thai"],
        address: {
          "@type": "PostalAddress",
          streetAddress: enderecoRua(unit),
          addressLocality: "Duque de Caxias",
          addressRegion: "RJ",
          addressCountry: "BR",
        },
        areaServed: { "@type": "City", name: "Duque de Caxias" },
        sameAs: INSTAGRAMS,
        priceRange: FAIXA_PRECO,
      },
      breadcrumb(`Unidade ${unit.name}`, url),
    ],
  };

  return { url, title, description, h1: `Oficina da Luta ${campos ? "em Campos Elíseos" : "no Jardim Primavera"}`, lead, mensagemWhatsapp: mensagem, corpo, jsonLd };
}

// ---------------------------------------------------------------
// Páginas das modalidades
// ---------------------------------------------------------------

interface TextoModalidade {
  nome: string;
  casa: RegExp;
  title: string;
  description: string;
  h1: string;
  lead: string;
  oQueE: string;
  extras: Pergunta[];
}

const TEXTOS: Record<string, TextoModalidade> = {
  "jiu-jitsu-duque-de-caxias": {
    nome: "Jiu-Jitsu",
    casa: /jiu-jitsu/i,
    title: "Jiu-Jitsu em Duque de Caxias | Oficina da Luta + HAZÁQ",
    description:
      "Aulas de Jiu-Jitsu em Duque de Caxias (RJ) para crianças, jovens e adultos, em Campos Elíseos e Jardim Primavera. Agende uma aula experimental.",
    h1: "Jiu-Jitsu em Duque de Caxias",
    lead: "Jiu-Jitsu para crianças, jovens e adultos em Campos Elíseos e Jardim Primavera, com a equipe Oficina da Luta + HAZÁQ.",
    oQueE:
      "O Jiu-Jitsu (também chamado de Jiu-Jitsu Brasileiro) é uma arte marcial de luta agarrada, baseada em alavancas, equilíbrio e técnica. O treino é feito com kimono, trabalha condicionamento físico, coordenação e disciplina, e a evolução é marcada por graduação em faixas.",
    extras: [
      {
        q: "A partir de que idade posso começar?",
        a: `As turmas são ${turmasTexto()}. As turmas Kids começam aos 4 anos.`,
      },
      {
        q: "Preciso ter experiência ou preparo físico?",
        a: "Não é preciso ter experiência. A aula experimental é o melhor jeito de conhecer o treino antes de decidir.",
      },
      {
        q: "O treino é com kimono?",
        a: "Sim, o Jiu-Jitsu é treinado com kimono. Para treinar sem kimono, veja a página de Grappling (No-Gi).",
      },
    ],
  },
  "grappling-no-gi-duque-de-caxias": {
    nome: "Grappling (No-Gi)",
    casa: /no-gi|grappling/i,
    title: "Grappling e No-Gi em Duque de Caxias | Oficina da Luta",
    description:
      "Aulas de Grappling (No-Gi) em Duque de Caxias (RJ): luta agarrada sem kimono no Jardim Primavera e em Campos Elíseos. Agende uma aula experimental.",
    h1: "Grappling (No-Gi) em Duque de Caxias",
    lead: "Luta agarrada sem kimono, com treinos nas unidades Jardim Primavera e Campos Elíseos.",
    oQueE:
      "O Grappling, também chamado de No-Gi, é a luta agarrada sem kimono, com roupa de treino. Mistura quedas, controle de posição e finalizações, com um ritmo que costuma ser mais rápido que o do Jiu-Jitsu com kimono.",
    extras: [
      {
        q: "Qual a diferença entre Grappling e Jiu-Jitsu?",
        a: "No Jiu-Jitsu o treino usa o kimono, e as pegadas na roupa fazem parte da técnica. No Grappling (No-Gi) não há kimono, então as pegadas são no corpo e o jogo tende a ser mais rápido.",
      },
      {
        q: "Quem pode treinar Grappling?",
        a: `A grade tem aulas para todas as idades e turmas Kids. As turmas de Jiu-Jitsu são ${turmasTexto()}. Pergunte pelo WhatsApp qual aula combina com a idade do aluno.`,
      },
      {
        q: "Preciso saber Jiu-Jitsu antes?",
        a: "Não é preciso. A aula experimental ajuda a conhecer o treino e a escolher a melhor turma.",
      },
    ],
  },
  "muay-thai-duque-de-caxias": {
    nome: "Muay Thai",
    casa: /muay thai/i,
    title: "Muay Thai em Duque de Caxias | Oficina da Luta + HAZÁQ",
    description:
      "Aulas de Muay Thai em Duque de Caxias (RJ), na unidade Campos Elíseos, para todas as idades. Veja os horários e agende uma aula experimental.",
    h1: "Muay Thai em Duque de Caxias",
    lead: "Muay Thai para todas as idades, na unidade Campos Elíseos da Oficina da Luta + HAZÁQ.",
    oQueE:
      "O Muay Thai, conhecido como a arte das oito armas, é uma arte marcial de origem tailandesa que usa socos, chutes, joelhadas e cotoveladas. O treino trabalha condicionamento físico, coordenação e técnica.",
    extras: [
      {
        q: "Quem pode treinar Muay Thai?",
        a: 'As aulas de Muay Thai da grade são para "Todas as idades".',
      },
      {
        q: "Preciso ter experiência ou preparo físico?",
        a: "Não é preciso ter experiência. A aula experimental é o melhor jeito de conhecer o treino antes de decidir.",
      },
    ],
  },
};

function paginaModalidade(slug: string, texto: TextoModalidade): Pagina {
  const url = `${SITE_URL}${slug}.html`;
  const unidades = UNIT_SCHEDULES.map((unit) => ({
    unit,
    dias: unit.schedule
      .map((day) => ({ day: day.day, rows: day.rows.filter((row) => texto.casa.test(row.activity)) }))
      .filter((day) => day.rows.length > 0),
  })).filter((item) => item.dias.length > 0);

  const mensagem = `Olá! Quero agendar uma aula experimental de ${texto.nome} na Oficina da Luta.`;

  const perguntas: Pergunta[] = [
    {
      q: `Onde tem aula de ${texto.nome} em Duque de Caxias?`,
      a: unidades.map((item) => `${item.unit.name}: ${item.unit.address}`).join(" | "),
    },
    ...texto.extras,
    {
      q: "Como agendo a aula experimental?",
      a: `Pelo WhatsApp ${WHATSAPP_DISPLAY} ou pelo formulário de aula experimental no site. A equipe confirma o dia e o horário com você.`,
    },
    { q: "Quanto custa treinar?", a: `${planosTexto()}. Confirme os valores com a equipe.` },
  ];

  const blocosUnidades = unidades
    .map((item) => {
      const mapa = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.unit.address)}`;
      return `<h2>Aulas em ${esc(item.unit.name)}</h2>
<div class="card">
<p><strong>${esc(item.unit.address)}</strong></p>
<p><a href="${mapa}" target="_blank" rel="noopener noreferrer">Ver no Google Maps</a> · <a href="./${item.unit.slug}.html">Página da unidade ${esc(item.unit.name)}</a></p>
</div>
${item.dias.map(tabelaDoDia).join("\n")}`;
    })
    .join("\n");

  const corpo = `
<h2>O que é ${esc(texto.nome)}</h2>
<div class="card"><p>${esc(texto.oQueE)}</p></div>
${blocosUnidades}
<p class="note">Horários conforme os cartazes das unidades. Podem mudar: confirme pelo WhatsApp antes de ir.</p>
${secaoPlanos()}
${secaoEquipe()}
${faq(perguntas)}

<h2>Conheça também</h2>
<ul class="links">
${linksModalidades()}
${linksUnidades()}
<li><a href="./">Atletas, vídeos e novidades</a></li>
<li><a href="./matricula.html">Matrícula online</a></li>
</ul>`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: `Aulas de ${texto.nome} em Duque de Caxias`,
        serviceType: texto.nome,
        description: texto.description,
        url,
        areaServed: { "@type": "City", name: "Duque de Caxias" },
        provider: {
          "@type": "SportsActivityLocation",
          name: "Oficina da Luta + HAZÁQ",
          url: SITE_URL,
          telephone: `+${WHATSAPP_NUMBER}`,
          image: `${SITE_URL}og-image.jpg`,
          sameAs: INSTAGRAMS,
          priceRange: FAIXA_PRECO,
          location: unidades.map((item) => ({
            "@type": "Place",
            name: `Unidade ${item.unit.name}`,
            address: {
              "@type": "PostalAddress",
              streetAddress: enderecoRua(item.unit),
              addressLocality: "Duque de Caxias",
              addressRegion: "RJ",
              addressCountry: "BR",
            },
          })),
        },
      },
      breadcrumb(texto.nome, url),
    ],
  };

  return {
    url,
    title: texto.title,
    description: texto.description,
    h1: texto.h1,
    lead: texto.lead,
    mensagemWhatsapp: mensagem,
    corpo,
    jsonLd,
  };
}

// ---------------------------------------------------------------
// Moldura comum das páginas
// ---------------------------------------------------------------

const ESTILO = `
:root{--bg:#faf9f7;--ink:#1a1a1a;--muted:#5f5f5f;--line:#dcd9d4;--red:#b3201f;--red-dark:#8f1918;--gold:#c9a227;--white:#fff}
*{box-sizing:border-box}
body{margin:0;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:var(--bg);color:var(--ink);line-height:1.55}
a{color:var(--red)}
.top{background:var(--ink);color:#fff}
.top a{color:#fff;text-decoration:none;font-weight:700;display:block;max-width:860px;margin:0 auto;padding:14px 16px}
.wrap{max-width:860px;margin:0 auto;padding:20px 16px 56px}
h1{font-size:1.7rem;line-height:1.2;margin:.4rem 0 .6rem}
h2{font-size:1.25rem;margin:2rem 0 .6rem;border-left:4px solid var(--red);padding-left:.6rem}
h3{font-size:1rem;margin:1.2rem 0 .4rem}
.lead{font-size:1.05rem;color:var(--muted);margin:0 0 1rem}
.cta{display:flex;flex-wrap:wrap;gap:.6rem;margin:1.2rem 0}
.btn{display:inline-block;padding:.8rem 1.1rem;border-radius:10px;font-weight:700;text-decoration:none;border:2px solid var(--red)}
.btn--primary{background:var(--red);color:#fff}
.btn--primary:hover{background:var(--red-dark)}
.btn--ghost{background:var(--white);color:var(--red)}
.card{background:var(--white);border:1px solid var(--line);border-radius:12px;padding:1rem 1.1rem}
.card p{margin:.25rem 0}
.table-wrap{overflow-x:auto;background:var(--white);border:1px solid var(--line);border-radius:10px}
table{border-collapse:collapse;width:100%;min-width:420px}
th,td{text-align:left;padding:.55rem .7rem;border-bottom:1px solid var(--line);font-size:.95rem}
th{background:#f1eee9}
tr:last-child td{border-bottom:0}
details{background:var(--white);border:1px solid var(--line);border-radius:10px;padding:.7rem 1rem;margin:.5rem 0}
summary{cursor:pointer;font-weight:700}
details p{margin:.6rem 0 0}
.plans{list-style:none;padding:0;margin:0}
.plans li{display:flex;justify-content:space-between;gap:1rem;padding:.5rem 0;border-bottom:1px solid var(--line)}
.plans li:last-child{border-bottom:0}
.note{font-size:.88rem;color:var(--muted);margin-top:1.2rem}
.team{list-style:none;padding:0;margin:0}
.team li{padding:.35rem 0}
.links{display:flex;flex-wrap:wrap;gap:.4rem 1.2rem;padding:0;list-style:none}
footer{border-top:1px solid var(--line);padding:1.2rem 16px;text-align:center;font-size:.9rem;color:var(--muted)}
.ck{position:fixed;left:.75rem;right:.75rem;bottom:.75rem;z-index:20;max-width:760px;margin:0 auto;background:var(--white);border:1px solid var(--line);border-radius:12px;padding:.8rem 1rem;box-shadow:0 8px 28px rgba(0,0,0,.18);display:flex;flex-wrap:wrap;gap:.6rem 1rem;align-items:center;justify-content:space-between;font-size:.9rem}
.ck p{margin:0;flex:1 1 260px}
.ck button{font:inherit;font-weight:700;padding:.5rem .9rem;border-radius:8px;border:2px solid var(--red);cursor:pointer}
.ck .ok{background:var(--red);color:#fff}
.ck .no{background:#fff;color:var(--red)}
`;

/** Aviso de cookies e Google Analytics: mesma escolha (localStorage) do site principal. */
const SCRIPT_COOKIES = `
(function(){
  var KEY="hazaq-cookies",GA="${GA_ID}",on=false;
  function load(){
    if(on)return;on=true;
    window.dataLayer=window.dataLayer||[];
    window.gtag=function(){window.dataLayer.push(arguments);};
    window.gtag("js",new Date());window.gtag("config",GA);
    var s=document.createElement("script");s.async=true;
    s.src="https://www.googletagmanager.com/gtag/js?id="+GA;document.head.appendChild(s);
  }
  function save(v){try{localStorage.setItem(KEY,v);}catch(e){}}
  var choice=null;try{choice=localStorage.getItem(KEY);}catch(e){}
  if(choice==="aceito"){load();return;}
  if(choice==="recusado")return;
  var box=document.createElement("div");box.className="ck";box.setAttribute("role","region");box.setAttribute("aria-label","Aviso de cookies");
  var p=document.createElement("p");
  p.textContent="Usamos cookies de estatística (Google Analytics) para entender como o site é usado. Eles só funcionam se você aceitar.";
  var no=document.createElement("button");no.className="no";no.type="button";no.textContent="Recusar";
  var ok=document.createElement("button");ok.className="ok";ok.type="button";ok.textContent="Aceitar";
  no.onclick=function(){save("recusado");box.remove();};
  ok.onclick=function(){save("aceito");box.remove();load();};
  box.appendChild(p);box.appendChild(no);box.appendChild(ok);document.body.appendChild(box);
})();
`;

function renderPagina(pagina: Pagina): string {
  const whatsapp = linkWhatsapp(pagina.mensagemWhatsapp);
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(pagina.title)}</title>
<meta name="description" content="${esc(pagina.description)}">
<meta name="robots" content="index, follow">
<link rel="canonical" href="${pagina.url}">
<link rel="icon" type="image/png" href="./favicon.png">
<meta name="theme-color" content="#1a1a1a">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="Oficina da Luta + HAZÁQ">
<meta property="og:title" content="${esc(pagina.title)}">
<meta property="og:description" content="${esc(pagina.description)}">
<meta property="og:url" content="${pagina.url}">
<meta property="og:image" content="${SITE_URL}og-image.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(pagina.jsonLd).replace(/</g, "\\u003c")}</script>
<style>${ESTILO}</style>
</head>
<body>
<div class="top"><a href="./">← Oficina da Luta + HAZÁQ</a></div>
<main class="wrap">
<h1>${esc(pagina.h1)}</h1>
<p class="lead">${esc(pagina.lead)}</p>
<div class="cta">
<a class="btn btn--primary" href="${whatsapp}" target="_blank" rel="noopener noreferrer">Agendar aula experimental</a>
<a class="btn btn--ghost" href="./matricula.html">Fazer matrícula online</a>
</div>
${pagina.corpo}
</main>
<footer>Oficina da Luta + HAZÁQ · Duque de Caxias, RJ · <a href="${whatsapp}" target="_blank" rel="noopener noreferrer">${esc(WHATSAPP_DISPLAY)}</a></footer>
<script>${SCRIPT_COOKIES}</script>
</body>
</html>
`;
}

function renderSitemap(slugs: string[]): string {
  const paginas = [
    { loc: SITE_URL, prioridade: "1.0" },
    ...slugs.map((slug) => ({ loc: `${SITE_URL}${slug}.html`, prioridade: "0.9" })),
    { loc: `${SITE_URL}matricula.html`, prioridade: "0.8" },
  ];
  const itens = paginas
    .map(
      (pagina) =>
        `  <url>\n    <loc>${pagina.loc}</loc>\n    <lastmod>${ATUALIZADO_EM}</lastmod>\n    <priority>${pagina.prioridade}</priority>\n  </url>`
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${itens}\n</urlset>\n`;
}

export function paginasSeo(): Plugin {
  return {
    name: "paginas-seo",
    apply: "build",
    generateBundle() {
      const paginas: { slug: string; pagina: Pagina }[] = [];

      for (const unit of UNIT_SCHEDULES) {
        if (unit.slug) paginas.push({ slug: unit.slug, pagina: paginaUnidade(unit) });
      }
      for (const modalidade of MODALIDADES_SEO) {
        const texto = TEXTOS[modalidade.slug];
        if (!texto) throw new Error(`Falta o texto da modalidade ${modalidade.slug} em scripts/paginas-seo.ts`);
        paginas.push({ slug: modalidade.slug, pagina: paginaModalidade(modalidade.slug, texto) });
      }

      for (const item of paginas) {
        this.emitFile({ type: "asset", fileName: `${item.slug}.html`, source: renderPagina(item.pagina) });
      }
      this.emitFile({ type: "asset", fileName: "sitemap.xml", source: renderSitemap(paginas.map((item) => item.slug)) });
    },
  };
}
