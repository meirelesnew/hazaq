import type { Plugin } from "vite";
import { UNIT_SCHEDULES } from "../src/data/horarios.ts";
import type { UnitSchedule } from "../src/data/horarios.ts";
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

interface PaginaUnidade {
  slug: string;
  title: string;
  description: string;
  h1: string;
  lead: string;
}

function dadosDaPagina(unit: UnitSchedule, atividades: string[]): PaginaUnidade {
  const slug = unit.slug ?? "";
  if (unit.name === "Campos Elíseos") {
    return {
      slug,
      title: "Jiu-Jitsu, Muay Thai e No-Gi em Campos Elíseos, Duque de Caxias | Oficina da Luta",
      description:
        "Oficina da Luta em Campos Elíseos, Duque de Caxias (RJ): Jiu-Jitsu, No-Gi, Muay Thai, Jump, Funcional e Dança. Turmas Kids, Juvenil e Adulto. Veja os horários e agende uma aula experimental.",
      h1: "Oficina da Luta em Campos Elíseos",
      lead: `${listaComE(atividades)} em Campos Elíseos, Duque de Caxias (RJ). Turmas Kids, Juvenil e Adulto, além de aulas para todas as idades.`,
    };
  }
  return {
    slug,
    title: "Jiu-Jitsu e Grappling no Jardim Primavera, Duque de Caxias | Oficina da Luta",
    description:
      "Oficina da Luta no Jardim Primavera, Duque de Caxias (RJ): Jiu-Jitsu com kimono e Grappling (No-Gi) para crianças, jovens e adultos. Planos a partir de R$ 100 por mês. Agende uma aula experimental.",
    h1: "Oficina da Luta no Jardim Primavera",
    lead: `${listaComE(atividades)} no Jardim Primavera, Duque de Caxias (RJ), para crianças, jovens e adultos.`,
  };
}

function perguntas(unit: UnitSchedule, atividades: string[]): { q: string; a: string }[] {
  const lista: { q: string; a: string }[] = [
    { q: `Onde fica a Oficina da Luta na unidade ${unit.name}?`, a: unit.address },
    { q: `Quais aulas existem na unidade ${unit.name}?`, a: `${listaComE(atividades)}. Veja a grade completa nesta página.` },
    {
      q: "Há turmas para crianças e adolescentes?",
      a: "Sim. A grade tem turmas Kids, Juvenil e Adulto, além de aulas para todas as idades. Pergunte pelo WhatsApp a faixa de idade de cada turma.",
    },
    {
      q: "Como agendo a aula experimental?",
      a: `Pelo WhatsApp ${WHATSAPP_DISPLAY} ou pelo formulário de aula experimental no site. A equipe confirma o dia e o horário com você.`,
    },
  ];
  if (unit.plans) {
    lista.push({
      q: "Quanto custa treinar?",
      a: `${unit.plans.map((plan) => `${plan.name}: ${plan.price}${plan.note ? ` (${plan.note})` : ""}`).join("; ")}. Confirme os valores com a equipe.`,
    });
  }
  lista.push({
    q: "Como faço a matrícula?",
    a: "Preencha a matrícula online. A academia recebe os dados e entra em contato para combinar o início das aulas.",
  });
  if (atividades.some((nome) => /no-gi|grappling/i.test(nome))) {
    lista.push({
      q: "Qual a diferença entre Jiu-Jitsu com kimono e No-Gi (Grappling)?",
      a: "No Jiu-Jitsu com kimono, o treino usa o kimono (gi), e as pegadas na roupa fazem parte da técnica. No No-Gi, também chamado de Grappling, o treino é sem kimono, com roupa de treino, e o ritmo costuma ser mais rápido.",
    });
  }
  return lista;
}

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

function tabelaDoDia(day: UnitSchedule["schedule"][number]): string {
  const linhas = day.rows
    .map(
      (row) =>
        `<tr><td>${esc(row.time)}</td><td>${esc(row.activity)}</td><td>${esc(row.classGroup)}</td></tr>`
    )
    .join("");
  return `<h3>${esc(day.day)}</h3><div class="table-wrap"><table><thead><tr><th>Horário</th><th>Modalidade</th><th>Turma</th></tr></thead><tbody>${linhas}</tbody></table></div>`;
}

function renderUnidade(unit: UnitSchedule): string {
  const atividades = [...new Set(unit.schedule.flatMap((day) => day.rows.map((row) => row.activity)))];
  const pagina = dadosDaPagina(unit, atividades);
  const url = `${SITE_URL}${pagina.slug}.html`;
  const outra = UNIT_SCHEDULES.find((item) => item.slug && item.slug !== unit.slug);
  const mensagem = `Olá! Quero agendar uma aula experimental na Oficina da Luta, unidade ${unit.name}.`;
  const whatsapp = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(mensagem)}`;
  const mapa = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(unit.address)}`;
  const faq = perguntas(unit, atividades);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SportsActivityLocation",
        name: `Oficina da Luta + HAZÁQ – ${unit.name}`,
        description: pagina.description,
        url,
        image: `${SITE_URL}og-image.jpg`,
        logo: `${SITE_URL}oficina-da-luta.png`,
        telephone: `+${WHATSAPP_NUMBER}`,
        sport: ["Jiu-Jitsu", "Grappling", "Muay Thai"],
        address: {
          "@type": "PostalAddress",
          streetAddress: unit.address.replace(/, Duque de Caxias - RJ.*$/, ""),
          addressLocality: "Duque de Caxias",
          addressRegion: "RJ",
          addressCountry: "BR",
        },
        areaServed: { "@type": "City", name: "Duque de Caxias" },
        sameAs: INSTAGRAMS,
        ...(unit.plans ? { priceRange: "R$ 100 a R$ 200 por mês" } : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Oficina da Luta + HAZÁQ", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: `Unidade ${unit.name}`, item: url },
        ],
      },
    ],
  };

  const planos = unit.plans
    ? `<h2>Planos e valores</h2><div class="card"><ul class="plans">${unit.plans
        .map(
          (plan) =>
            `<li><span>${esc(plan.name)}${plan.note ? ` — ${esc(plan.note)}` : ""}</span><strong>${esc(plan.price)}</strong></li>`
        )
        .join("")}</ul></div>`
    : "";

  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(pagina.title)}</title>
<meta name="description" content="${esc(pagina.description)}">
<meta name="robots" content="index, follow">
<link rel="canonical" href="${url}">
<link rel="icon" type="image/png" href="./favicon.png">
<meta name="theme-color" content="#1a1a1a">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="Oficina da Luta + HAZÁQ">
<meta property="og:title" content="${esc(pagina.title)}">
<meta property="og:description" content="${esc(pagina.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE_URL}og-image.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, "\\u003c")}</script>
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

<h2>Endereço e contato</h2>
<div class="card">
<p><strong>${esc(unit.address)}</strong></p>
<p>WhatsApp: <a href="${whatsapp}" target="_blank" rel="noopener noreferrer">${esc(WHATSAPP_DISPLAY)}</a></p>
<p><a href="${mapa}" target="_blank" rel="noopener noreferrer">Ver no Google Maps</a></p>
</div>

<h2>Horários das aulas</h2>
${unit.schedule.map(tabelaDoDia).join("\n")}
<p class="note">Horários conforme os cartazes da unidade. Podem mudar: confirme pelo WhatsApp antes de ir.</p>
${planos}

<h2>Perguntas frequentes</h2>
${faq.map((item) => `<details><summary>${esc(item.q)}</summary><p>${esc(item.a)}</p></details>`).join("\n")}

<h2>Conheça também</h2>
<ul class="links">
${outra && outra.slug ? `<li><a href="./${outra.slug}.html">Unidade ${esc(outra.name)}</a></li>` : ""}
<li><a href="./">Atletas, vídeos e novidades</a></li>
<li><a href="./matricula.html">Matrícula online</a></li>
</ul>
</main>
<footer>Oficina da Luta + HAZÁQ · Duque de Caxias, RJ · <a href="${whatsapp}" target="_blank" rel="noopener noreferrer">${esc(WHATSAPP_DISPLAY)}</a></footer>
<script>${SCRIPT_COOKIES}</script>
</body>
</html>
`;
}

function renderSitemap(): string {
  const paginas = [
    { loc: SITE_URL, prioridade: "1.0" },
    ...UNIT_SCHEDULES.filter((unit) => unit.slug).map((unit) => ({
      loc: `${SITE_URL}${unit.slug}.html`,
      prioridade: "0.9",
    })),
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
      for (const unit of UNIT_SCHEDULES) {
        if (!unit.slug) continue;
        this.emitFile({ type: "asset", fileName: `${unit.slug}.html`, source: renderUnidade(unit) });
      }
      this.emitFile({ type: "asset", fileName: "sitemap.xml", source: renderSitemap() });
    },
  };
}
