/* ============================================
   WA RIIIDER — Security Utilities
   ============================================ */

/**
 * Escapes HTML special characters to prevent XSS.
 * Use on ALL user-controlled strings before inserting into innerHTML.
 */
export function escapeHTML(str) {
  if (str == null) return '';
  const s = String(str);
  const div = document.createElement('div');
  div.textContent = s;
  return div.innerHTML;
}

/**
 * Sanitize a phone number — only allow digits, +, spaces
 */
export function sanitizePhone(phone) {
  if (!phone) return '';
  return String(phone).replace(/[^\d+\s()-]/g, '');
}

/**
 * Validate and clamp a cart quantity
 */
export function clampQuantity(qty) {
  const n = parseInt(qty, 10);
  if (isNaN(n) || n < 1) return 1;
  return Math.min(n, 20); // Max 20 per item
}

/**
 * Validate a cart item structure
 */
export function isValidCartItem(item) {
  return (
    item &&
    (typeof item.id === 'number' || typeof item.id === 'string') &&
    typeof item.size === 'string' &&
    item.size.length > 0 &&
    typeof item.quantity === 'number' &&
    item.quantity > 0 &&
    item.quantity <= 20
  );
}
