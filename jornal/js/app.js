/* ==========================================================================
   GAZETA MINAS - motor do site (lê os dados de dados/noticias.js)
   ========================================================================== */

/* Identidade: vem de dados/config.js (window.GM_CONFIG). Padrões de reserva abaixo. */
const CONFIG_PADRAO = {
  nome: "GAZETA", nome_uf: "MINAS", tagline: "NOTÍCIAS O DIA TODO",
  telefone: "(32) 99827-0797", whatsapp: "5532998270797",
  email: "faleconosco@gazetaminas.org.br", horario: "Seg - Sex: 9h às 18h",
  cidade: "Minas Gerais / Rio de Janeiro",
  redes: { facebook: "#", instagram: "#", youtube: "#", twitter: "#" },
  sobre: "Jornal independente com notícias atualizadas o dia todo sobre política, " +
         "economia, saúde, esporte e muito mais.",
  paleta: { marinho: "#0A2A4F", marinho2: "#0E365F", vermelho: "#D62828", vermelho2: "#b11f1f" }
};
const _cfg = window.GM_CONFIG || {};
const GM_CONFIG = Object.assign({}, CONFIG_PADRAO, _cfg, {
  redes: Object.assign({}, CONFIG_PADRAO.redes, _cfg.redes || {}),
  paleta: Object.assign({}, CONFIG_PADRAO.paleta, _cfg.paleta || {})
});

/* ------------------------------------------------------------------ */
const DADOS = (window.GM_DADOS || { editorias: [], noticias: [], atualizado_em: "" });
const MATERIAS = window.GM_MATERIAS || [];
const EDITORIAS = DADOS.editorias || [];
const OVERRIDES = window.GM_OVERRIDES || { ocultar: [], destacar: [] };

/* Mescla matérias dos jornalistas + notícias automáticas e aplica moderação. */
const NOTICIAS = (function () {
  const ocultos = new Set(OVERRIDES.ocultar || []);
  const base = (MATERIAS || []).concat(DADOS.noticias || [])
    .slice().sort((a, b) => String(b.data_iso || "").localeCompare(String(a.data_iso || "")));
  let lista = base.filter(n => !ocultos.has(n.id));
  const dest = (OVERRIDES.destacar || []).filter(id => !ocultos.has(id));
  if (dest.length) {
    const setD = new Set(dest);
    const mapa = new Map(lista.map(n => [n.id, n]));
    const topo = dest.map(id => mapa.get(id)).filter(Boolean);
    lista = topo.concat(lista.filter(n => !setD.has(n.id)));
  }
  return lista;
})();
const ANUNCIOS = window.GM_ANUNCIOS || {};
const IMG_PLACEHOLDER =
  "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 90'>" +
    "<rect width='160' height='90' fill='#0A2A4F'/>" +
    "<text x='80' y='43' fill='#ffffff' font-family='Georgia,serif' font-size='16' " +
    "font-weight='bold' text-anchor='middle'>GAZETA</text>" +
    "<text x='80' y='61' fill='#D62828' font-family='Georgia,serif' font-size='16' " +
    "font-weight='bold' text-anchor='middle'>MINAS</text></svg>");

const MESES = ["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];
const MESES_LONG = ["janeiro","fevereiro","março","abril","maio","junho","julho",
  "agosto","setembro","outubro","novembro","dezembro"];
const DIAS = ["domingo","segunda-feira","terça-feira","quarta-feira","quinta-feira",
  "sexta-feira","sábado"];

/* ----------------------------- utilidades ------------------------- */
const qs  = (s, el = document) => el.querySelector(s);
const qsa = (s, el = document) => Array.from(el.querySelectorAll(s));
const esc = s => (s || "").replace(/[&<>"]/g, c =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const param = k => new URLSearchParams(location.search).get(k) || "";
const img = n => n.imagem || IMG_PLACEHOLDER;
const linkNoticia = n => "noticia.html?id=" + encodeURIComponent(n.id);
const linkEditoria = e => "editoria.html?cat=" + encodeURIComponent(e);

function dataCurta(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d)) return "";
  return `${d.getDate()} ${MESES[d.getMonth()]} ${d.getFullYear()}`;
}
function dataLonga(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d)) return "";
  const h = String(d.getHours()).padStart(2, "0") + "h" +
            String(d.getMinutes()).padStart(2, "0");
  return `${DIAS[d.getDay()]}, ${d.getDate()} de ${MESES_LONG[d.getMonth()]} de ` +
         `${d.getFullYear()} • ${h}`;
}
function hojeExtenso() {
  const d = new Date();
  return `${DIAS[d.getDay()]}, ${d.getDate()} de ${MESES_LONG[d.getMonth()]} de ${d.getFullYear()}`;
}
function porEditoria(e) { return NOTICIAS.filter(n => n.editoria === e); }

/* -------------------------- chrome (topo/rodapé) ------------------ */
function logoHTML(classe = "", forcarTexto = false) {
  const conteudo = (!forcarTexto && GM_CONFIG.logo)
    ? `<img class="logo-img" src="${esc(GM_CONFIG.logo)}" alt="${esc(GM_CONFIG.nome)} ${esc(GM_CONFIG.nome_uf)}">`
    : `<span class="marca">${GM_CONFIG.nome}&nbsp;<span class="uf">${GM_CONFIG.nome_uf}</span></span>
    <span class="regua"></span>
    <span class="tagline">${GM_CONFIG.tagline}</span>`;
  return `<a class="logo ${classe}${(!forcarTexto && GM_CONFIG.logo) ? ' logo-imagem' : ''}" href="index.html" aria-label="${GM_CONFIG.nome} ${GM_CONFIG.nome_uf}">
    ${conteudo}
  </a>`;
}

function renderChrome() {
  const atAtiva = document.body.dataset.cat || "";
  const pagina = document.body.dataset.pagina;

  /* topbar */
  const topbar = qs("#topbar");
  if (topbar) {
    const telFmt = "+55 " + String(GM_CONFIG.telefone || "").replace(/[()]/g, "").trim();
    const icoTel = `<svg class="tb-ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.4 0 .8-.3 1l-2.2 2.2z"/></svg>`;
    const icoMail = `<svg class="tb-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>`;
    const icoHora = `<svg class="tb-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`;
    const icoFb = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7h2.3l.4-2.9h-2.7V9.2c0-.8.2-1.4 1.4-1.4h1.5V5.2c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.1H8.2V14h2.3v7h3z"/></svg>`;
    const icoIg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="3.8"/><circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none"/></svg>`;
    topbar.innerHTML = `<div class="container">
      <div class="tb-info">
        <span><a href="tel:+${GM_CONFIG.whatsapp}">${icoTel} ${telFmt}</a></span>
        <span><a href="mailto:${GM_CONFIG.email}">${icoMail} ${GM_CONFIG.email}</a></span>
        <span>${icoHora} ${GM_CONFIG.horario}</span>
      </div>
      <div class="tb-redes">
        <a href="${GM_CONFIG.redes.facebook}" title="Facebook" aria-label="Facebook" target="_blank" rel="noopener">${icoFb}</a>
        <a href="${GM_CONFIG.redes.instagram}" title="Instagram" aria-label="Instagram" target="_blank" rel="noopener">${icoIg}</a>
      </div>
    </div>`;
  }

  /* masthead */
  const mast = qs("#masthead");
  const icoTv = `<svg class="tv-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="m7 3 5 4 5-4"/></svg>`;
  const btnTv = GM_CONFIG.tv_news
    ? `<a class="btn-tv" href="${esc(GM_CONFIG.tv_news)}" target="_blank" rel="noopener" title="TV Gazeta News">${icoTv}<span>TV Gazeta News</span></a>`
    : "";
  if (mast) mast.innerHTML = `<div class="container">
      ${logoHTML()}
      <div class="mast-dir">
        ${btnTv}
        <form class="busca" onsubmit="return GM.buscar(event)">
          <input type="search" id="campo-busca" placeholder="Buscar notícias..."
                 aria-label="Buscar" value="${esc(param('busca'))}">
          <button type="submit" aria-label="Buscar">🔍</button>
        </form>
      </div>
    </div>`;

  /* nav */
  const nav = qs("#nav");
  if (nav) {
    const itens = ['<li><a href="index.html"' +
      (pagina === "home" ? ' class="ativo"' : '') + '>Início</a></li>']
      .concat(EDITORIAS.map(e =>
        `<li><a href="${linkEditoria(e)}"${e === atAtiva ? ' class="ativo"' : ''}>${esc(e)}</a></li>`));
    nav.innerHTML = `<div class="container">
        ${logoHTML("logo-nav oculto", true)}
        <button class="nav-toggle" aria-label="Menu" onclick="GM.menu()">☰</button>
        <ul class="nav-lista" id="nav-lista">${itens.join("")}</ul>
      </div>`;
  }

  /* ticker */
  const ticker = qs("#ticker");
  if (ticker) {
    const ult = NOTICIAS.slice(0, 8).map(n =>
      `<a href="${linkNoticia(n)}">${esc(n.titulo)}</a>`).join('<span class="sep">•</span>');
    ticker.innerHTML = `<div class="container">
        <span class="rot"><span class="bolinha"></span>ÚLTIMAS</span>
        <div class="ticker-track">${ult || "Sem notícias ainda."}</div>
      </div>`;
  }

  /* rodapé */
  const rod = qs("#rodape");
  if (rod) {
    const colEd = EDITORIAS.slice(0, 6).map(e => `<a href="${linkEditoria(e)}">${esc(e)}</a>`).join("");
    const colEd2 = EDITORIAS.slice(6).map(e => `<a href="${linkEditoria(e)}">${esc(e)}</a>`).join("");
    rod.innerHTML = `<div class="container">
      <div class="grid">
        <div>
          ${logoHTML("", true)}
          <p class="sobre">${esc(GM_CONFIG.sobre)}</p>
        </div>
        <div><h4>Editorias</h4>${colEd}</div>
        <div><h4>Mais</h4>${colEd2}
          <a href="index.html">Início</a></div>
        <div>
          <h4>Fale conosco</h4>
          <a href="tel:+${GM_CONFIG.whatsapp}">📞 ${GM_CONFIG.telefone}</a>
          <a href="mailto:${GM_CONFIG.email}">✉️ ${GM_CONFIG.email}</a>
          <a>🕘 ${GM_CONFIG.horario}</a>
          <a>📍 ${GM_CONFIG.cidade}</a>
        </div>
      </div>
      <div class="base">
        <span>© ${new Date().getFullYear()} ${GM_CONFIG.nome} ${GM_CONFIG.nome_uf}. Todos os direitos reservados.</span>
        <span>Fontes: ${esc((DADOS.fontes || []).join(" • ") || DADOS.credito_fonte || "")} • Atualizado em ${dataCurta(DADOS.atualizado_em)}</span>
      </div>
    </div>`;
  }
}

/* ------------------------------ componentes ----------------------- */
function cardHTML(n) {
  return `<article class="card">
    <a class="thumb" href="${linkNoticia(n)}">
      <img loading="lazy" src="${esc(img(n))}" alt="${esc(n.titulo)}"
           onerror="this.src='${IMG_PLACEHOLDER}'"></a>
    <div class="corpo">
      <a href="${linkEditoria(n.editoria)}" class="kicker">${esc(n.editoria)}</a>
      <a href="${linkNoticia(n)}"><h3 class="titulo">${esc(n.titulo)}</h3></a>
      <p class="resumo">${esc(n.resumo)}</p>
      <div class="meta"><b>${esc(n.autor)}</b> • ${dataCurta(n.data_iso)}</div>
    </div>
  </article>`;
}

function itemListaHTML(n) {
  return `<article class="lista-item">
    <a href="${linkNoticia(n)}"><img loading="lazy" src="${esc(img(n))}" alt="${esc(n.titulo)}"
        onerror="this.src='${IMG_PLACEHOLDER}'"></a>
    <div>
      <a href="${linkEditoria(n.editoria)}" class="kicker">${esc(n.editoria)}</a>
      <a href="${linkNoticia(n)}"><h3 class="titulo">${esc(n.titulo)}</h3></a>
      <p class="resumo">${esc(n.resumo)}</p>
      <div class="meta"><b>${esc(n.autor)}</b> • ${dataCurta(n.data_iso)}</div>
    </div>
  </article>`;
}

function secaoHTML(titulo, link) {
  return `<div class="secao"><h2>${esc(titulo)}</h2><span class="linha"></span>` +
    (link ? `<a class="ver-mais" href="${link}">Ver mais →</a>` : "") + `</div>`;
}

/* -------------------------------- HOME ---------------------------- */
function renderHome() {
  const alvo = qs("#conteudo");
  if (!NOTICIAS.length) { alvo.innerHTML = avisoVazio(); return; }

  const destaques = NOTICIAS.slice(0, 5);
  const [capa, ...mini] = destaques;

  const hero = `<section class="hero">
    <a class="hero-principal" href="${linkNoticia(capa)}">
      <img src="${esc(img(capa))}" alt="${esc(capa.titulo)}" onerror="this.src='${IMG_PLACEHOLDER}'">
      <span class="capa"></span>
      <div class="texto">
        <span class="kicker">${esc(capa.editoria)}</span>
        <h2 class="titulo">${esc(capa.titulo)}</h2>
        <p class="resumo">${esc(capa.resumo)}</p>
      </div>
    </a>
    <div class="hero-lista">
      ${mini.map(n => `<a class="hero-mini" href="${linkNoticia(n)}">
        <img src="${esc(img(n))}" alt="${esc(n.titulo)}" onerror="this.src='${IMG_PLACEHOLDER}'">
        <div><span class="kicker">${esc(n.editoria)}</span>
          <h3 class="titulo">${esc(n.titulo)}</h3></div></a>`).join("")}
    </div>
  </section>`;

  /* coluna principal: últimas + blocos por editoria */
  const ultimas = NOTICIAS.slice(5, 11);
  let colEsq = secaoHTML("Últimas Notícias", "") +
    `<div class="cards">${ultimas.map(cardHTML).join("")}</div>` +
    bannerHTML("meio", "BANNER 1500×250");

  EDITORIAS.forEach(e => {
    const lista = porEditoria(e).slice(0, 3);
    if (lista.length < 2) return;
    colEsq += secaoHTML(e, linkEditoria(e)) +
      `<div class="cards">${lista.map(cardHTML).join("")}</div>`;
  });
  colEsq += bannerHTML("inferior", "BANNER 1500×250");

  const conteudo = hero + bannerHTML("superior", "BANNER 1500×250") + `<div class="grade">
      <div>${colEsq}</div>
      <aside class="sidebar">${sidebarHTML()}</aside>
    </div>`;
  alvo.innerHTML = conteudo;
}

/* ------------------------------ publicidade ----------------------- */
// Renderiza UM anúncio (vídeo / imagem / texto), com legenda opcional embaixo.
function unidadeAnuncioHTML(a) {
  const legenda = a.legenda ? `<div class="pub-legenda">${esc(a.legenda)}</div>` : "";
  const comLink = (html) => a.link
    ? `<a href="${esc(a.link)}" target="_blank" rel="noopener sponsored">${html}</a>` : html;
  if (a.video) {
    const v = `<video class="pub-media" src="${esc(a.video)}" autoplay loop muted playsinline
                 preload="metadata"></video>`;
    const box = `<div class="pub-video">${comLink(v)}` +
      `<button class="pub-mute" type="button" onclick="return GM.mute(this)" aria-label="Ativar som">🔇</button></div>`;
    return `<div class="pub-item">${box}${legenda}</div>`;
  }
  if (a.imagem) {
    const im = `<img class="pub-img" src="${esc(a.imagem)}" alt="Publicidade" loading="lazy">`;
    return `<div class="pub-item">${comLink(im)}${legenda}</div>`;
  }
  if (a.legenda) {
    return `<div class="pub-item">${comLink(`<div class="pub-texto">${esc(a.legenda)}</div>`)}</div>`;
  }
  return "";
}

// Um espaço pode ter VÁRIOS anúncios (lista); eles se organizam em grade.
function bannerHTML(slot, rotulo) {
  const raw = ANUNCIOS[slot];
  const itens = (Array.isArray(raw) ? raw : (raw ? [raw] : []))
    .filter(a => a && a.ativo !== false && (a.video || a.imagem || a.legenda));
  if (itens.length) {
    const cls = "pub-grupo " + (slot === "lateral" ? "lateral" : "full");
    return `<div class="publicidade"><div class="${cls}">` +
      itens.map(unidadeAnuncioHTML).join("") + `</div></div>`;
  }
  return `<div class="publicidade vazio"><div class="pub-ph">` +
    `<b>PUBLICIDADE</b><span>${esc(rotulo || "BANNER")}</span></div></div>`;
}

function newsletterHTML() {
  const nlEmail = GM_CONFIG.newsletter_email || GM_CONFIG.email;
  const volta = (typeof location !== "undefined" && location.origin)
    ? location.origin + location.pathname + "?assinado=1" : "";
  return `
    <div class="widget newsletter">
      <h3>📰 Newsletter</h3>
      <div class="conteudo">
        <p class="nl-txt">Receba as principais notícias do dia direto no seu e-mail.</p>
        <form class="nl-form" action="https://formsubmit.co/${esc(nlEmail)}" method="POST">
          <input type="hidden" name="_subject" value="Nova inscrição na newsletter — ${esc(GM_CONFIG.nome)} ${esc(GM_CONFIG.nome_uf)}">
          <input type="hidden" name="_captcha" value="false">
          <input type="hidden" name="_template" value="table">
          ${volta ? `<input type="hidden" name="_next" value="${esc(volta)}">` : ""}
          <input type="email" name="email" required placeholder="Seu melhor e-mail" aria-label="Seu e-mail">
          <button type="submit">Assinar</button>
          <span class="nl-nota">Sem spam. Cancele quando quiser.</span>
        </form>
      </div>
    </div>`;
}

function sidebarHTML() {
  const maisLidas = [...NOTICIAS].sort(() => Math.random() - 0.5).slice(0, 6);
  return `
    <div class="widget">
      <h3>Mais lidas</h3>
      <div class="conteudo">
        <ol class="mais-lidas">
          ${maisLidas.map(n => `<li><a href="${linkNoticia(n)}">${esc(n.titulo)}</a></li>`).join("")}
        </ol>
      </div>
    </div>
    ${bannerHTML("lateral", "BANNER 300×250")}
    <div class="widget envie">
      <h3>Envie seu conteúdo</h3>
      <div class="bloco"><span class="rot">Por WhatsApp</span>
        <a href="https://wa.me/${GM_CONFIG.whatsapp}">${GM_CONFIG.telefone}</a></div>
      <div class="bloco"><span class="rot">Por e-mail</span>
        <a href="mailto:${GM_CONFIG.email}">${GM_CONFIG.email}</a></div>
    </div>`;
}

/* ------------------------------ EDITORIA -------------------------- */
function renderEditoria() {
  const alvo = qs("#conteudo");
  const busca = param("busca");
  const cat = param("cat");
  let lista, titulo, desc;

  if (busca) {
    const t = busca.toLowerCase();
    lista = NOTICIAS.filter(n =>
      (n.titulo + " " + n.resumo + " " + n.editoria + " " + (n.tags || []).join(" "))
        .toLowerCase().includes(t));
    titulo = `Busca: “${busca}”`;
    desc = `${lista.length} resultado(s) encontrado(s).`;
    document.title = `Busca: ${busca} — ${GM_CONFIG.nome} ${GM_CONFIG.nome_uf}`;
  } else {
    lista = cat ? porEditoria(cat) : NOTICIAS;
    titulo = cat || "Todas as notícias";
    desc = `${lista.length} notícia(s) na editoria.`;
    document.body.dataset.cat = cat;
    document.title = `${titulo} — ${GM_CONFIG.nome} ${GM_CONFIG.nome_uf}`;
  }

  const corpo = lista.length
    ? `<div class="lista">${lista.map(itemListaHTML).join("")}</div>`
    : `<div class="aviso">Nenhuma notícia encontrada.</div>`;

  alvo.innerHTML = bannerHTML("superior", "BANNER 1500×250") + `
    <div class="cabecalho-editoria"><h1>${esc(titulo)}</h1><p>${esc(desc)}</p></div>
    <div class="grade">
      <div>${corpo}</div>
      <aside class="sidebar">${sidebarHTML()}</aside>
    </div>`;
}

/* ------------------------------ NOTÍCIA --------------------------- */
function renderNoticia() {
  const alvo = qs("#conteudo");
  const n = NOTICIAS.find(x => x.id === param("id"));
  if (!n) {
    alvo.innerHTML = `<div class="aviso">Notícia não encontrada.
      <br><a class="voltar" href="index.html">← Voltar à capa</a></div>`;
    return;
  }
  document.title = `${n.titulo} — ${GM_CONFIG.nome} ${GM_CONFIG.nome_uf}`;
  document.body.dataset.cat = n.editoria;

  const relacionadas = porEditoria(n.editoria).filter(x => x.id !== n.id).slice(0, 3);
  const tags = (n.tags || []).map(t =>
    `<a href="editoria.html?busca=${encodeURIComponent(t)}">#${esc(t)}</a>`).join("");

  alvo.innerHTML = bannerHTML("superior", "BANNER 1500×250") + `<div class="grade">
    <div>
      <article class="artigo">
        <a class="voltar" href="${linkEditoria(n.editoria)}">← ${esc(n.editoria)}</a>
        <span class="kicker">${esc(n.editoria)}</span>
        <h1>${esc(n.titulo)}</h1>
        <div class="artigo-meta">
          <span>Por <b>${esc(n.autor)}</b></span>
          <span>${dataLonga(n.data_iso)}</span>
        </div>
        <figure>
          <img src="${esc(img(n))}" alt="${esc(n.titulo)}" onerror="this.style.display='none'">
          <figcaption>Foto: ${esc(n.fonte || DADOS.credito_fonte || "")}</figcaption>
        </figure>
        <div class="texto">${n.corpo_html || ("<p>" + esc(n.resumo) + "</p>")}</div>
        ${tags ? `<div class="tags">${tags}</div>` : ""}
        ${n.fonte === "Gazeta Minas"
          ? `<div class="fonte-box">Matéria produzida pela redação do
               <b>${esc(GM_CONFIG.nome)} ${esc(GM_CONFIG.nome_uf)}</b>. Autoria: <b>${esc(n.autor)}</b>.</div>`
          : `<div class="fonte-box">
               Reproduzido de <b>${esc(n.fonte || DADOS.credito_fonte || "")}</b>
               sob licença de uso livre com crédito (Creative Commons / conteúdo público).
               ${n.fonte_url ? `<a href="${esc(n.fonte_url)}" target="_blank" rel="noopener">Ler no site da fonte →</a>` : ""}
             </div>`}
      </article>
      ${relacionadas.length ? secaoHTML("Relacionadas", linkEditoria(n.editoria)) +
        `<div class="cards">${relacionadas.map(cardHTML).join("")}</div>` : ""}
    </div>
    <aside class="sidebar">${sidebarHTML()}</aside>
  </div>`;
}

/* ------------------------------ aviso vazio ----------------------- */
function avisoVazio() {
  return `<div class="aviso">
    <h2>Ainda não há notícias publicadas.</h2>
    <p>Rode <code>atualizar.bat</code> (ou <code>python atualizar.py</code>) para
       buscar as notícias dos feeds configurados.</p>
  </div>`;
}

/* ------------------------------ ações ----------------------------- */
const GM = {
  buscar(ev) {
    ev.preventDefault();
    const v = qs("#campo-busca").value.trim();
    if (v) location.href = "editoria.html?busca=" + encodeURIComponent(v);
    return false;
  },
  menu() { qs("#nav-lista").classList.toggle("aberto"); },
  mute(btn) {
    const v = btn.parentElement.querySelector("video");
    if (!v) return false;
    v.muted = !v.muted;
    if (!v.muted) { v.play && v.play().catch(() => {}); }
    btn.textContent = v.muted ? "🔇" : "🔊";
    btn.setAttribute("aria-label", v.muted ? "Ativar som" : "Mutar");
    return false;
  }
};
window.GM = GM;

/* ------------------------------ contador de visitas --------------- */
// Avisa o painel (backend) que houve uma visita. Conta no máx. 1x a cada 30 min
// por navegador (aproxima "visitas", não recarregamentos). À prova de falha.
function registrarVisita() {
  try {
    const url = GM_CONFIG.contador;
    if (!url || typeof localStorage === "undefined") return;
    const agora = Date.now();
    const ult = +(localStorage.getItem("gm_visita") || 0);
    if (agora - ult < 30 * 60 * 1000) return;
    localStorage.setItem("gm_visita", String(agora));
    if (navigator.sendBeacon) navigator.sendBeacon(url);
    else fetch(url, { method: "POST", keepalive: true, mode: "no-cors" });
  } catch (e) { /* silencioso */ }
}

/* ------------------------------ paleta ---------------------------- */
function aplicarPaleta(p) {
  if (!p) return;
  const r = document.documentElement.style;
  if (p.marinho)  r.setProperty("--marinho", p.marinho);
  if (p.marinho2) r.setProperty("--marinho-2", p.marinho2);
  if (p.vermelho)  r.setProperty("--vermelho", p.vermelho);
  if (p.vermelho2) r.setProperty("--vermelho-2", p.vermelho2);
}

/* ------------------------------ boot ------------------------------ */
document.addEventListener("DOMContentLoaded", () => {
  aplicarPaleta(GM_CONFIG.paleta);
  renderChrome();
  const p = document.body.dataset.pagina;
  if (p === "home") renderHome();
  else if (p === "editoria") renderEditoria();
  else if (p === "noticia") renderNoticia();
  // re-render chrome caso a editoria ativa tenha sido definida ao montar a página
  renderChrome();
  registrarVisita();
  // confirmação de inscrição na newsletter (volta do FormSubmit com ?assinado=1)
  if (param("assinado") === "1") {
    const aviso = document.createElement("div");
    aviso.className = "nl-toast";
    aviso.innerHTML = "✅ Inscrição recebida! Obrigado por assinar a newsletter.";
    document.body.appendChild(aviso);
    setTimeout(() => aviso.classList.add("mostra"), 50);
    setTimeout(() => aviso.remove(), 6000);
  }
});
