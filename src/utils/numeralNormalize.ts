/**
 * Normalizes Arabic-Indic (٠-٩) and Eastern Arabic/Persian (۰-۹) digits
 * plus Arabic decimal separators (٫) and Unicode minus (−) to ASCII.
 */
export function normalizeDigits(raw: string): string {
  return raw
    .replace(/[\u0660-\u0669]/g, (ch) => String(ch.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (ch) => String(ch.charCodeAt(0) - 0x06f0))
    .replace(/\u066B/g, '.')
    .replace(/\u2212/g, '-');
}

/**
 * Normalizes digits and preserves decimal, negative sign, and empty string
 * cleanly for numeric engineering inputs.
 */
export function normalizeNumericInput(raw: string): string {
  if (raw === '') return '';
  const ascii = normalizeDigits(raw);
  return ascii.replace(/[^0-9.-]/g, '');
}
