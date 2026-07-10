// Nombres de hojas del libro Excel (fuente de autoría en español).
export const SHEETS = {
  SITIO: 'Sitio',
  MANUAL: 'Manual',
  SECCIONES: 'Secciones',
  TEXTOS: 'Textos',
  PASOS: 'Pasos',
  CAPTURAS: 'Capturas',
  OBJETIVOS: 'Objetivos',
  SCOPE: 'Scope',
  ROLES: 'Roles',
  CALLOUTS: 'Callouts',
  GLOSARIO: 'Glosario',
  FAQ: 'FAQ',
  SOPORTE: 'Soporte',
  DESCARGA: 'Descarga',
};

// Cada hoja de bloque → tipo interno + columnas esperadas (en orden).
export const BLOCK_SHEETS = [
  { sheet: SHEETS.TEXTOS,    type: 'text',     columns: ['SeccionID', 'Orden', 'estilo', 'texto'] },
  { sheet: SHEETS.PASOS,     type: 'paso',     columns: ['SeccionID', 'Orden', 'texto'] },
  { sheet: SHEETS.CAPTURAS,  type: 'captura',  columns: ['SeccionID', 'Orden', 'archivo', 'tituloPie', 'pie'] },
  { sheet: SHEETS.OBJETIVOS, type: 'objetivo', columns: ['SeccionID', 'Orden', 'icono', 'texto'] },
  { sheet: SHEETS.SCOPE,     type: 'scope',    columns: ['SeccionID', 'Orden', 'tipo', 'texto'] },
  { sheet: SHEETS.ROLES,     type: 'rol',      columns: ['SeccionID', 'Orden', 'icono', 'titulo', 'items'] },
  { sheet: SHEETS.CALLOUTS,  type: 'callout',  columns: ['SeccionID', 'Orden', 'tipo', 'icono', 'texto'] },
  { sheet: SHEETS.GLOSARIO,  type: 'glosario', columns: ['SeccionID', 'Orden', 'termino', 'definicion'] },
  { sheet: SHEETS.FAQ,       type: 'faq',      columns: ['SeccionID', 'Orden', 'pregunta', 'respuesta'] },
  { sheet: SHEETS.SOPORTE,   type: 'soporte',  columns: ['SeccionID', 'Orden', 'tipo', 'etiqueta', 'valor', 'url'] },
  { sheet: SHEETS.DESCARGA,  type: 'descarga', columns: ['SeccionID', 'Orden', 'tienda', 'plataforma', 'url', 'archivoQR'] },
];

// Tipos que se renderizan agrupados en un contenedor (los demás van sueltos).
export const GROUPABLE_TYPES = new Set([
  'paso', 'captura', 'objetivo', 'scope', 'rol', 'glosario', 'faq', 'soporte', 'descarga',
]);
