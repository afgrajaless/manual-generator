import { GROUPABLE_TYPES } from '../schema.js';
import { inline, escapeHtml } from '../util/format.js';
import {
  renderText, renderStepsGroup, renderCallout, renderGlossaryGroup, renderFaqGroup,
  renderGalleryGroup, renderGoalsGroup, renderScopeGroup, renderRolesGroup,
  renderSupportGroup, renderDownloadGroup,
} from './blocks.js';

// Ordena por `orden` y fusiona corridas contiguas de un mismo tipo agrupable.
export function groupBlocks(blocks) {
  const sorted = [...blocks].sort((a, b) => a.orden - b.orden);
  const units = [];
  for (const block of sorted) {
    if (GROUPABLE_TYPES.has(block.type)) {
      const last = units[units.length - 1];
      if (last && last.kind === 'group' && last.type === block.type) {
        last.items.push(block);
      } else {
        units.push({ kind: 'group', type: block.type, items: [block] });
      }
    } else {
      units.push({ kind: 'single', block });
    }
  }
  return units;
}

const GROUP_RENDERERS = {
  paso: renderStepsGroup,
  captura: renderGalleryGroup,
  objetivo: renderGoalsGroup,
  scope: renderScopeGroup,
  rol: renderRolesGroup,
  glosario: renderGlossaryGroup,
  faq: renderFaqGroup,
  soporte: renderSupportGroup,
  descarga: renderDownloadGroup,
};
const SINGLE_RENDERERS = { text: renderText, callout: renderCallout };

function renderUnit(unit) {
  if (unit.kind === 'group') return GROUP_RENDERERS[unit.type](unit.items);
  return SINGLE_RENDERERS[unit.block.type](unit.block);
}

// Tipos que llevan su propio contenedor y NO van dentro del .card.
const OUTSIDE_CARD = new Set(['faq', 'soporte']);

// Renderiza una sección completa con su número calculado.
export function renderSection(section, numero) {
  const units = groupBlocks(section.blocks);
  const inside = units.filter((u) => !(u.kind === 'group' && OUTSIDE_CARD.has(u.type)));
  const outside = units.filter((u) => u.kind === 'group' && OUTSIDE_CARD.has(u.type));
  const head = `<div class="sec-head"><div class="num">${numero}</div><h2>${inline(section.titulo)}</h2></div>`;
  const card = inside.length ? `<div class="card">\n${inside.map(renderUnit).join('\n')}\n</div>` : '';
  const loose = outside.map(renderUnit).join('\n');
  return `<section id="${escapeHtml(section.id)}">\n${head}\n${card}\n${loose}\n</section>`;
}
