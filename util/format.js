// Escapa los caracteres con significado en HTML.
export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Escapa HTML y luego convierte **texto** en <b>texto</b>.
export function inline(value) {
  return escapeHtml(value).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
}

// Divide una celda multilínea en líneas recortadas, sin vacías.
export function lines(value) {
  return String(value ?? '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
}
