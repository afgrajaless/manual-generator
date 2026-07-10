import { inline, escapeHtml } from '../util/format.js';

// Párrafo o encabezado según estilo.
export function renderText(block) {
  if (block.estilo === 'h3') return `<h3>${inline(block.texto)}</h3>`;
  if (block.estilo === 'h4') return `<h4>${inline(block.texto)}</h4>`;
  const cls = block.estilo === 'lead' ? ' class="lead"' : '';
  return `<p${cls}>${inline(block.texto)}</p>`;
}

// Lista numerada de pasos.
export function renderStepsGroup(items) {
  const lis = items.map((b) => `<li>${inline(b.texto)}</li>`).join('\n');
  return `<ol class="steps">\n${lis}\n</ol>`;
}

// Aviso destacado (tip = verde, info = azul por defecto).
export function renderCallout(block) {
  const cls = block.tipo === 'tip' ? 'callout tip' : 'callout';
  return `<div class="${cls}"><span class="i">${escapeHtml(block.icono)}</span><div>${inline(block.texto)}</div></div>`;
}

// Lista de definiciones del glosario.
export function renderGlossaryGroup(items) {
  const rows = items
    .map((b) => `<div class="gitem"><dt>${inline(b.termino)}</dt><dd>${inline(b.definicion)}</dd></div>`)
    .join('\n');
  return `<dl class="glossary">\n${rows}\n</dl>`;
}

// Acordeón de preguntas frecuentes.
export function renderFaqGroup(items) {
  return items
    .map((b) => `<details class="faq"><summary>${inline(b.pregunta)}</summary><div class="a">${inline(b.respuesta)}</div></details>`)
    .join('\n');
}

// Galería de capturas dentro de "teléfonos".
export function renderGalleryGroup(items) {
  const figs = items
    .map((b) => `<figure class="shot"><div class="phone"><img src="assets/${escapeHtml(b.archivo)}" alt="${escapeHtml(b.tituloPie)}"></div><figcaption><b>${inline(b.tituloPie)}</b>${inline(b.pie)}</figcaption></figure>`)
    .join('\n');
  return `<div class="gallery">\n${figs}\n</div>`;
}

// Chips de objetivos específicos.
export function renderGoalsGroup(items) {
  return items
    .map((b) => `<div class="goal"><div class="g">${escapeHtml(b.icono)}</div><div>${inline(b.texto)}</div></div>`)
    .join('\n');
}

// Cajas de alcance: agrupa por tipo (in/out) conservando el orden de aparición.
export function renderScopeGroup(items) {
  const groups = [];
  for (const b of items) {
    let g = groups.find((x) => x.tipo === b.tipo);
    if (!g) { g = { tipo: b.tipo, items: [] }; groups.push(g); }
    g.items.push(b);
  }
  const boxes = groups
    .map((g) => {
      const isOut = g.tipo === 'out';
      const heading = isOut ? 'Qué no puedes hacer' : 'Qué puedes hacer';
      const lis = g.items.map((b) => `<li>${inline(b.texto)}</li>`).join('\n');
      return `<div class="scope ${isOut ? 'out' : 'in'}"><h4>${heading}</h4><ul>\n${lis}\n</ul></div>`;
    })
    .join('\n');
  return groups.length > 1 ? `<div class="cols2">\n${boxes}\n</div>` : boxes;
}

// Bloques de rol con su lista de funciones.
export function renderRolesGroup(items) {
  return items
    .map((b) => {
      const lis = b.items.map((t) => `<li>${inline(t)}</li>`).join('\n');
      return `<div class="role"><div class="rh"><div class="ic">${escapeHtml(b.icono)}</div><b>${inline(b.titulo)}</b></div><div class="rb"><ul>\n${lis}\n</ul></div></div>`;
    })
    .join('\n');
}

// Tarjeta de soporte/contacto.
export function renderSupportGroup(items) {
  const rows = items
    .map((b) => {
      const label = b.etiqueta ? `<b>${inline(b.etiqueta)}:</b> ` : '';
      if (b.tipo === 'email') return `<div>${label}<a href="mailto:${escapeHtml(b.valor)}">${escapeHtml(b.valor)}</a></div>`;
      if (b.tipo === 'tel') return `<div>${label}<a href="tel:${escapeHtml(b.valor)}">${escapeHtml(b.valor)}</a></div>`;
      if (b.tipo === 'enlace') return `<div>${label}<a href="${escapeHtml(b.url)}" target="_blank" rel="noopener">${inline(b.valor)}</a></div>`;
      return `<div>${label}${inline(b.valor)}</div>`;
    })
    .join('\n');
  return `<div class="support"><div class="ic">💡</div><div>\n${rows}\n</div></div>`;
}

// Sección de descarga con tiendas y códigos QR.
export function renderDownloadGroup(items) {
  const stores = items
    .map((b) => `<div class="store"><div class="qr"><img src="assets/${escapeHtml(b.archivoQR)}" alt="Código QR ${escapeHtml(b.tienda)}" /></div><div class="name">${escapeHtml(b.tienda)}</div><div class="sub">${escapeHtml(b.plataforma)}</div><a class="link" href="${escapeHtml(b.url)}" target="_blank" rel="noopener">Abrir en ${escapeHtml(b.tienda)}</a></div>`)
    .join('\n');
  return `<div class="download">\n${stores}\n</div>`;
}
