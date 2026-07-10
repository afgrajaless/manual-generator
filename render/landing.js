import { inline, escapeHtml } from '../util/format.js';
import { renderDownloadGroup } from './blocks.js';

// Tarjeta de selección de un manual en el index.
function choiceCard(manual) {
  const bullets = manual.cardBullets.map((b) => `<li>${inline(b)}</li>`).join('\n');
  return `<a class="choice" href="${escapeHtml(manual.id)}.html">
  <div class="ic">${escapeHtml(manual.emoji)}</div>
  <h3>${escapeHtml(manual.cardTitulo || `Manual del ${manual.nombreCorto}`)}</h3>
  <p>${inline(manual.cardDescripcion)}</p>
  <ul>
${bullets}
  </ul>
  <span class="go">Abrir manual →</span>
</a>`;
}

// Página de inicio con el selector de manuales.
export function renderIndex(site, manuals) {
  const ordered = [...manuals].sort((a, b) => a.orden - b.orden);
  const choices = ordered.map(choiceCard).join('\n');
  const download = site.descarga && site.descarga.length
    ? `<section id="descarga">
      <div class="sec-head"><div class="num">↓</div><h2>Descarga la aplicación</h2></div>
      <div class="card">
        <p class="lead" style="margin-top:0">Escanea el código con la cámara de tu teléfono para descargar la app, o toca el enlace.</p>
        ${renderDownloadGroup(site.descarga)}
      </div>
    </section>`
    : '';
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${escapeHtml(site.tituloSitio)} · Manual de Usuario</title>
<link rel="stylesheet" href="styles.css" />
</head>
<body class="modo-${escapeHtml(site.modo)}">
  <header class="cover" id="top">
    <div class="inner">
      <span class="kicker">Manual de Usuario</span>
      <h1>${inline(site.tituloSitio)}</h1>
      <div class="cover-row">
        <img class="cover-logo" src="assets/logo.svg" alt="Logo UTP" />
        <div class="cover-textcol">
          <p class="subtitle">${inline(site.subtituloPortada)}</p>
          <p>${inline(site.textoPortada)}</p>
        </div>
      </div>
      <div class="meta">
        <div>Año <b>${escapeHtml(site.anio)}</b></div>
        <div>Versión <b>${escapeHtml(site.version)}</b></div>
      </div>
    </div>
  </header>
  <div class="landing">
    <div class="choose">
${choices}
    </div>
    ${download}
    <div class="end" style="margin-top:34px">
      <div class="foot-logos" style="flex-direction:row;justify-content:center;gap:30px;align-items:center;margin-bottom:18px">
        <img src="assets/logo.svg" alt="GTISI" style="height:40px;width:auto" />
        <img src="assets/ministerioeducacion.png" alt="Ministerio de Educación Nacional" style="max-width:150px;height:auto" />
      </div>
      <p>${escapeHtml(site.anio)} · Versión ${escapeHtml(site.version)} · Universidad Tecnológica de Pereira</p>
    </div>
  </div>
</body>
</html>
`;
}
