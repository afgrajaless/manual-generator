import { renderSection } from './section.js';
import { inline, escapeHtml } from '../util/format.js';

// Script de scroll-spy y botón "arriba" (idéntico al sitio actual).
const SCROLL_SCRIPT = `<script>
  const links = [...document.querySelectorAll('#toc a')];
  const map = {};
  links.forEach(a => map[a.getAttribute('href').slice(1)] = a);
  const obs = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{
      if(e.isIntersecting){
        links.forEach(l=>l.classList.remove('active'));
        map[e.target.id]?.classList.add('active');
      }
    });
  },{rootMargin:'-20% 0px -70% 0px'});
  document.querySelectorAll('section[id]').forEach(s=>obs.observe(s));
  const toTop = document.getElementById('toTop');
  addEventListener('scroll',()=>{ toTop.classList.toggle('show', scrollY>600); });
</script>`;

// Entrada del índice lateral.
function tocEntry(section, numero) {
  return `<li><a href="#${escapeHtml(section.id)}"><span class="n">${numero}</span> ${inline(section.tocLabel)}</a></li>`;
}

// Página HTML completa de un manual.
export function renderManualPage(manual, otherManual, site) {
  const ordered = [...manual.sections].sort((a, b) => a.orden - b.orden);
  const toc = ordered.map((s, i) => tocEntry(s, i + 1)).join('\n');
  const sections = ordered.map((s, i) => renderSection(s, i + 1)).join('\n\n');
  const cross = otherManual
    ? `<a class="crosslink" href="${escapeHtml(otherManual.id)}.html">${escapeHtml(otherManual.emoji)} Manual del ${escapeHtml(otherManual.nombreCorto)}</a>`
    : '';
  const coverLink = otherManual
    ? `<div><a href="${escapeHtml(otherManual.id)}.html" style="color:#bcd2ff">Ver Manual del ${escapeHtml(otherManual.nombreCorto)} →</a></div>`
    : '';
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${escapeHtml(manual.titulo)}</title>
<link rel="stylesheet" href="styles.css" />
</head>
<body class="modo-${escapeHtml(site.modo)}">
<div class="layout">
  <aside class="sidebar">
    <div class="brand">
      <div class="logo"><img src="assets/${escapeHtml(site.logoArchivo)}" alt="${escapeHtml(site.logoAlt)}" /></div>
      <div><b>${escapeHtml(site.marcaNombre)}</b><span>${escapeHtml(site.marcaSub)}</span></div>
    </div>
    <span class="rolepill">${escapeHtml(manual.emoji)} ${escapeHtml(manual.nombreCorto)}</span>
    <a class="home-link" href="index.html">← Cambiar de manual</a>
    <nav>
      <ul class="toc" id="toc">
${toc}
      </ul>
    </nav>
    <div class="foot">
      <div class="foot-logos">
        <img class="foot-logo gtisi" src="assets/logo.svg" alt="GTISI · Gestión de Tecnologías" />
        <img class="foot-logo" src="assets/ministerioeducacion.png" alt="Ministerio de Educación Nacional" />
      </div>
      <div>${escapeHtml(site.anio)} · Versión ${escapeHtml(site.version)}</div>
    </div>
  </aside>
  <div class="main">
    <div class="topbar">
      <div class="logo">${escapeHtml(site.logoTexto)}</div><b>${escapeHtml(manual.nombreCorto)}</b>
      ${cross}
    </div>
    <header class="cover" id="top">
      <div class="inner">
        <span class="kicker">${escapeHtml(manual.kicker)}</span>
        <h1>${inline(manual.titulo)}</h1>
        <div class="cover-row">
          <img class="cover-logo" src="assets/logo.svg" alt="Logo UTP" />
          <div class="cover-textcol">
            <p class="subtitle">${inline(manual.subtitulo)}</p>
            <p>${inline(manual.descripcion)}</p>
          </div>
        </div>
        <div class="meta">
          <div>Año <b>${escapeHtml(site.anio)}</b></div>
          <div>Versión <b>${escapeHtml(site.version)}</b></div>
          ${coverLink}
        </div>
      </div>
    </header>
    <div class="wrap">

${sections}

    </div>
  </div>
</div>
<button class="toTop" id="toTop" onclick="document.getElementById('top').scrollIntoView()">↑ Índice</button>
${SCROLL_SCRIPT}
</body>
</html>
`;
}
