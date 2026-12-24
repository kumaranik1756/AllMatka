const UNICODE_FRACTIONS: Record<string, number> = {
  '½': 0.5,
  '⅓': 1 / 3,
  '⅔': 2 / 3,
  '¼': 0.25,
  '¾': 0.75,
  '⅛': 0.125,
  '⅜': 0.375,
  '⅝': 0.625,
  '⅞': 0.875,
};

function parseSingleNumber(token: string): number | null {
  const s = token.trim();
  if (!s) return null;

  if (UNICODE_FRACTIONS[s] !== undefined) return UNICODE_FRACTIONS[s];

  // Mixed number with unicode fraction e.g. "1½" or "2¼"
  const mixedUni = s.match(/^(\d+)\s*([½⅓⅔¼¾⅛⅜⅝⅞])$/);
  if (mixedUni) {
    return parseInt(mixedUni[1], 10) + (UNICODE_FRACTIONS[mixedUni[2]] || 0);
  }

  // Mixed fraction e.g. "1 1/2"
  const mixedFrac = s.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (mixedFrac) {
    const den = parseInt(mixedFrac[3], 10);
    return den ? parseInt(mixedFrac[1], 10) + parseInt(mixedFrac[2], 10) / den : null;
  }

  // Simple fraction e.g. "3/4"
  const simpleFrac = s.match(/^(\d+)\/(\d+)$/);
  if (simpleFrac) {
    const den = parseInt(simpleFrac[2], 10);
    return den ? parseInt(simpleFrac[1], 10) / den : null;
  }

  // Plain decimal / integer
  if (/^\d+(?:\.\d+)?$/.test(s)) {
    return parseFloat(s);
  }

  return null;
}

function formatScaledValue(val: number): string {
  if (!Number.isFinite(val) || val <= 0) return '';
  const whole = Math.floor(val);
  const frac = val - whole;

  if (frac < 0.06) return String(whole || 0);
  if (frac > 0.94) return String(whole + 1);

  const candidates: [number, string][] = [
    [0.125, '⅛'],
    [0.25, '¼'],
    [1 / 3, '⅓'],
    [0.5, '½'],
    [2 / 3, '⅔'],
    [0.75, '¾'],
  ];

  for (const [num, glyph] of candidates) {
    if (Math.abs(frac - num) < 0.07) {
      return whole > 0 ? `${whole}${glyph}` : glyph;
    }
  }

  if (val >= 10) return String(Math.round(val));
  return val.toFixed(1).replace(/\.0$/, '');
}

export function scaleQuantity(quantity: string, factor: number): string {
  const raw = String(quantity || '').trim();
  if (!raw || Math.abs(factor - 1) < 0.001) return raw;
  if (/^(to taste|as needed|garnish|for garnish|optional|pinch|dash|some)$/i.test(raw)) {
    return raw;
  }

  // Range e.g. "2-3" or "2–3"
  const rangeMatch = raw.match(/^([0-9½⅓⅔¼¾⅛⅜⅝⅞.\s/]+)\s*[-–]\s*([0-9½⅓⅔¼¾⅛⅜⅝⅞.\s/]+)$/);
  if (rangeMatch) {
    const a = parseSingleNumber(rangeMatch[1]);
    const b = parseSingleNumber(rangeMatch[2]);
    if (a !== null && b !== null) {
      return `${formatScaledValue(a * factor)}–${formatScaledValue(b * factor)}`;
    }
  }

  const single = parseSingleNumber(raw);
  if (single !== null) {
    return formatScaledValue(single * factor);
  }

  // Leading numeric value with extra word e.g. "200g" or "2 tbsp"
  const lead = raw.match(/^([0-9½⅓⅔¼¾⅛⅜⅝⅞]+(?:\s+[0-9]+\/[0-9]+|\/[0-9]+|\.[0-9]+)?)\s*(.*)$/);
  if (lead) {
    const n = parseSingleNumber(lead[1]);
    if (n !== null) {
      const scaled = formatScaledValue(n * factor);
      return lead[2] ? `${scaled} ${lead[2]}` : scaled;
    }
  }

  return raw;
}
