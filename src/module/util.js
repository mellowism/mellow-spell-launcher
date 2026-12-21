/** Escape text for HTML element content and quoted attributes. */
export function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[c]);
}

/**
 * Value for a `data-tooltip="…"` attribute. Foundry inserts the tooltip as
 * HTML, so the text is escaped twice: once for the attribute, once for the
 * tooltip itself.
 */
export function tooltipAttr(text) {
  return escapeHtml(escapeHtml(text));
}
