export interface ParsedDimensions {
  widthCm: number | null;
  heightCm: number | null;
  lengthCm: number | null;
  footprintCm: number;
  isTray: boolean;
  isCompact: boolean;
}

export interface HamperPackableItem {
  id: string;
  name: string;
  category?: string;
  dimensions?: string;
}

export interface HamperSlotLayout {
  slotIndex: number;
  xPercent: number;
  yPercent: number;
  widthPercent: number;
  heightPercent: number;
  rotationDeg: number;
  zIndex: number;
  isTray: boolean;
}

const TRAY_KEYWORDS = /\b(tray|urli|platter|plate|bowl|coaster)\b/i;
const COMPACT_KEYWORDS = /\b(tea\s*light|t-light|t\s*light|tealight|melt)\b/i;

function toCm(val: number, unit: string): number {
  const u = unit.toLowerCase();
  if (u.startsWith('in')) return val * 2.54;
  return val;
}

export function parseProductDimensions(
  dimensions?: string,
  name?: string,
  category?: string
): ParsedDimensions {
  const raw = (dimensions || '').trim();
  let widthCm: number | null = null;
  let heightCm: number | null = null;
  let lengthCm: number | null = null;

  if (raw) {
    // Match labeled dimensions like "Width: 12.5 centimeters", "W-3 CM", "17.5cm (L)"
    const wMatch =
      raw.match(/(?:width|w)\s*[:\-]?\s*(\d+(?:\.\d+)?)\s*(cm|centimet(?:er|re)s?|in(?:ch(?:es)?)?)?/i) ||
      raw.match(/(\d+(?:\.\d+)?)\s*(cm|centimet(?:er|re)s?|in(?:ch(?:es)?)?)?\s*\(\s*w\s*\)/i);
    const lMatch =
      raw.match(/(?:length|l|dia(?:meter)?)\s*[:\-]?\s*(\d+(?:\.\d+)?)\s*(cm|centimet(?:er|re)s?|in(?:ch(?:es)?)?)?/i) ||
      raw.match(/(\d+(?:\.\d+)?)\s*(cm|centimet(?:er|re)s?|in(?:ch(?:es)?)?)?\s*\(\s*l\s*\)/i);
    const hMatch =
      raw.match(/(?:height|h)\s*[:\-]?\s*(?:approx\.?\s*)?(\d+(?:\.\d+)?)\s*(cm|centimet(?:er|re)s?|in(?:ch(?:es)?)?)?/i) ||
      raw.match(/(\d+(?:\.\d+)?)\s*(cm|centimet(?:er|re)s?|in(?:ch(?:es)?)?)?\s*\(\s*h\s*\)/i);

    const globalInch = /\b(in|inch|inches)\b/i.test(raw);
    const defaultUnit = globalInch ? 'in' : 'cm';

    if (wMatch) widthCm = toCm(parseFloat(wMatch[1]), wMatch[2] || defaultUnit);
    if (lMatch) lengthCm = toCm(parseFloat(lMatch[1]), lMatch[2] || defaultUnit);
    if (hMatch) heightCm = toCm(parseFloat(hMatch[1]), hMatch[2] || defaultUnit);

    // Fallback for "8cm x 8cm", "8*8 Inch", or "7cm * 4cm *2cm"
    if (widthCm === null && lengthCm === null) {
      const xMatch = raw.match(/(\d+(?:\.\d+)?)\s*(cm|in)?\s*[x×*]\s*(\d+(?:\.\d+)?)\s*(cm|in)?/i);
      if (xMatch) {
        const unit = xMatch[4] || xMatch[2] || defaultUnit;
        widthCm = toCm(parseFloat(xMatch[1]), unit);
        lengthCm = toCm(parseFloat(xMatch[3]), unit);
      }
    }
  }

  const lateralVals = [widthCm, lengthCm].filter((v): v is number => v !== null && !Number.isNaN(v));
  const footprintCm = lateralVals.length > 0 ? Math.max(...lateralVals) : 7.0;

  const combinedText = `${name || ''} ${category || ''}`;
  const isTray =
    footprintCm >= 11.5 ||
    (TRAY_KEYWORDS.test(combinedText) && (heightCm === null || heightCm <= 6.5));
  const isCompact =
    !isTray && (footprintCm <= 4.5 || COMPACT_KEYWORDS.test(combinedText));

  return {
    widthCm,
    heightCm,
    lengthCm,
    footprintCm,
    isTray,
    isCompact,
  };
}

const MICRO_ROTATIONS = [-4.5, 3.8, -2.5, 4.2, -3.5, 2.8];

interface Coords {
  x: number;
  y: number;
  w: number;
  h: number;
}

const STANDARD_PRESETS: Record<number, Coords[]> = {
  1: [{ x: 50, y: 50, w: 46, h: 46 }],
  2: [
    { x: 34, y: 46, w: 38, h: 38 },
    { x: 66, y: 54, w: 38, h: 38 },
  ],
  3: [
    { x: 33, y: 34, w: 35, h: 35 },
    { x: 67, y: 35, w: 35, h: 35 },
    { x: 50, y: 67, w: 36, h: 36 },
  ],
  4: [
    { x: 33, y: 33, w: 33, h: 33 },
    { x: 67, y: 35, w: 33, h: 33 },
    { x: 34, y: 67, w: 33, h: 33 },
    { x: 66, y: 65, w: 33, h: 33 },
  ],
  5: [
    { x: 24, y: 33, w: 29, h: 29 },
    { x: 50, y: 29, w: 29, h: 29 },
    { x: 76, y: 33, w: 29, h: 29 },
    { x: 36, y: 66, w: 31, h: 31 },
    { x: 64, y: 66, w: 31, h: 31 },
  ],
  6: [
    { x: 23, y: 32, w: 28, h: 28 },
    { x: 50, y: 29, w: 28, h: 28 },
    { x: 77, y: 32, w: 28, h: 28 },
    { x: 24, y: 67, w: 28, h: 28 },
    { x: 50, y: 69, w: 28, h: 28 },
    { x: 76, y: 67, w: 28, h: 28 },
  ],
};

export function computeHamperLayout(items: HamperPackableItem[]): HamperSlotLayout[] {
  const count = items.length;
  if (count === 0) return [];

  const parsed = items.map((item, idx) => ({
    idx,
    dims: parseProductDimensions(item.dimensions, item.name, item.category),
  }));

  const trays = parsed.filter((p) => p.dims.isTray);
  const uprights = parsed.filter((p) => !p.dims.isTray);

  const layouts: HamperSlotLayout[] = new Array(count);

  // Tray-aware layout: place wide tray(s) across bottom, upright candles nestled above
  if (trays.length === 1 && uprights.length >= 1 && count <= 6) {
    const trayItem = trays[0];
    layouts[trayItem.idx] = {
      slotIndex: trayItem.idx,
      xPercent: 50,
      yPercent: uprights.length <= 3 ? 69 : 74,
      widthPercent: 58,
      heightPercent: 34,
      rotationDeg: 1.2,
      zIndex: 4,
      isTray: true,
    };

    const upperCount = uprights.length;
    const upperCoords: Coords[] =
      upperCount === 1
        ? [{ x: 50, y: 32, w: 38, h: 38 }]
        : upperCount === 2
        ? [
            { x: 34, y: 33, w: 34, h: 34 },
            { x: 66, y: 33, w: 34, h: 34 },
          ]
        : upperCount === 3
        ? [
            { x: 24, y: 32, w: 28, h: 28 },
            { x: 50, y: 29, w: 28, h: 28 },
            { x: 76, y: 32, w: 28, h: 28 },
          ]
        : upperCount === 4
        ? [
            { x: 25, y: 27, w: 26, h: 26 },
            { x: 50, y: 26, w: 26, h: 26 },
            { x: 75, y: 27, w: 26, h: 26 },
            { x: 50, y: 49, w: 26, h: 26 },
          ]
        : [
            { x: 23, y: 26, w: 25, h: 25 },
            { x: 50, y: 25, w: 25, h: 25 },
            { x: 77, y: 26, w: 25, h: 25 },
            { x: 35, y: 48, w: 25, h: 25 },
            { x: 65, y: 48, w: 25, h: 25 },
          ];

    uprights.forEach((u, i) => {
      const c = upperCoords[i] || upperCoords[upperCoords.length - 1];
      const scaleBoost = u.dims.isCompact ? 0.86 : 1;
      layouts[u.idx] = {
        slotIndex: u.idx,
        xPercent: c.x,
        yPercent: c.y,
        widthPercent: Math.round(c.w * scaleBoost),
        heightPercent: Math.round(c.h * scaleBoost),
        rotationDeg: MICRO_ROTATIONS[u.idx % MICRO_ROTATIONS.length],
        zIndex: 2 + Math.round(c.y / 25),
        isTray: false,
      };
    });

    return layouts;
  }

  // Standard organic presets for 1..6 items (or dynamic grid fallback if > 6)
  const preset = STANDARD_PRESETS[count];
  if (preset) {
    parsed.forEach((p, i) => {
      const c = preset[i];
      const scaleBoost = p.dims.isCompact ? 0.88 : p.dims.isTray ? 1.12 : 1;
      layouts[p.idx] = {
        slotIndex: p.idx,
        xPercent: c.x,
        yPercent: c.y,
        widthPercent: Math.min(62, Math.round(c.w * scaleBoost)),
        heightPercent: Math.min(52, Math.round(c.h * (p.dims.isTray ? 0.86 : scaleBoost))),
        rotationDeg: p.dims.isTray ? 1.5 : MICRO_ROTATIONS[i % MICRO_ROTATIONS.length],
        zIndex: 2 + Math.round(c.y / 25),
        isTray: p.dims.isTray,
      };
    });
    return layouts;
  }

  // Fallback for > 6 items
  const cols = 3;
  const rows = Math.ceil(count / cols);
  parsed.forEach((p, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = 22 + col * 28;
    const y = 24 + (row / Math.max(1, rows - 1)) * 52;
    layouts[p.idx] = {
      slotIndex: p.idx,
      xPercent: x,
      yPercent: y,
      widthPercent: 25,
      heightPercent: 25,
      rotationDeg: MICRO_ROTATIONS[i % MICRO_ROTATIONS.length],
      zIndex: 2 + row,
      isTray: p.dims.isTray,
    };
  });
  return layouts;
}
