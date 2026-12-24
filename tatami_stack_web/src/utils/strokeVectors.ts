import { KANJIVG_STROKES, KANJIVG_VIEWBOX } from '../data/kanjivgStrokes';

export interface Point2D {
  x: number;
  y: number;
}

export interface ResolvedStroke {
  d: string;
  transform?: string;
  /** Start point normalized to 0..100 percentage coordinates */
  start: Point2D;
  /** End point normalized to 0..100 percentage coordinates */
  end: Point2D;
  /** Start point in 0..109 SVG viewBox coordinates */
  startRaw: Point2D;
  /** End point in 0..109 SVG viewBox coordinates */
  endRaw: Point2D;
  /** 1-based stroke number */
  strokeNumber: number;
}

const SVG_TOKEN_REGEX = /[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g;

/**
 * Parses an SVG path `d` string (supporting both absolute and relative M/L/H/V/C/S/Q/T/Z commands)
 * and returns its exact start and end coordinates in the path's coordinate space.
 */
export function parseSvgPathEndpoints(d: string): { start: Point2D; end: Point2D } {
  const tokens = d.match(SVG_TOKEN_REGEX) ?? [];
  let i = 0;
  let cmd = '';
  let cx = 0;
  let cy = 0;
  let startX = 0;
  let startY = 0;
  let hasStart = false;
  let subpathStartX = 0;
  let subpathStartY = 0;

  const isCommand = (t: string | undefined) => Boolean(t && /^[a-zA-Z]$/.test(t));
  const nextNum = () => {
    const val = parseFloat(tokens[i++] ?? '0');
    return Number.isFinite(val) ? val : 0;
  };

  while (i < tokens.length) {
    if (isCommand(tokens[i])) {
      cmd = tokens[i++];
    } else if (!cmd) {
      i++;
      continue;
    }

    switch (cmd) {
      case 'M': {
        cx = nextNum();
        cy = nextNum();
        if (!hasStart) {
          startX = cx;
          startY = cy;
          hasStart = true;
        }
        subpathStartX = cx;
        subpathStartY = cy;
        cmd = 'L';
        break;
      }
      case 'm': {
        cx += nextNum();
        cy += nextNum();
        if (!hasStart) {
          startX = cx;
          startY = cy;
          hasStart = true;
        }
        subpathStartX = cx;
        subpathStartY = cy;
        cmd = 'l';
        break;
      }
      case 'L': {
        cx = nextNum();
        cy = nextNum();
        break;
      }
      case 'l': {
        cx += nextNum();
        cy += nextNum();
        break;
      }
      case 'H': {
        cx = nextNum();
        break;
      }
      case 'h': {
        cx += nextNum();
        break;
      }
      case 'V': {
        cy = nextNum();
        break;
      }
      case 'v': {
        cy += nextNum();
        break;
      }
      case 'C': {
        nextNum();
        nextNum();
        nextNum();
        nextNum();
        cx = nextNum();
        cy = nextNum();
        break;
      }
      case 'c': {
        nextNum();
        nextNum();
        nextNum();
        nextNum();
        cx += nextNum();
        cy += nextNum();
        break;
      }
      case 'S':
      case 'Q': {
        nextNum();
        nextNum();
        cx = nextNum();
        cy = nextNum();
        break;
      }
      case 's':
      case 'q': {
        nextNum();
        nextNum();
        cx += nextNum();
        cy += nextNum();
        break;
      }
      case 'T': {
        cx = nextNum();
        cy = nextNum();
        break;
      }
      case 't': {
        cx += nextNum();
        cy += nextNum();
        break;
      }
      case 'A': {
        nextNum();
        nextNum();
        nextNum();
        nextNum();
        nextNum();
        cx = nextNum();
        cy = nextNum();
        break;
      }
      case 'a': {
        nextNum();
        nextNum();
        nextNum();
        nextNum();
        nextNum();
        cx += nextNum();
        cy += nextNum();
        break;
      }
      case 'Z':
      case 'z': {
        cx = subpathStartX;
        cy = subpathStartY;
        cmd = '';
        break;
      }
      default: {
        cmd = '';
        break;
      }
    }
  }

  return {
    start: { x: startX, y: startY },
    end: { x: cx, y: cy },
  };
}

/**
 * Resolves authentic KanjiVG SVG strokes for any single Japanese character OR 2-character
 * yoon combination (e.g. きゃ, シュ) inside a unified 0..109 viewBox.
 */
export function getAuthenticStrokesForGlyph(glyph: string): ResolvedStroke[] {
  if (!glyph) return [];
  const chars = Array.from(glyph.trim());
  if (chars.length === 0) return [];

  const toPct = (v: number) => Math.round(((v / KANJIVG_VIEWBOX) * 100) * 10) / 10;

  if (chars.length === 1) {
    const paths = KANJIVG_STROKES[chars[0]];
    if (!paths || paths.length === 0) return [];
    return paths.map((d, idx) => {
      const { start, end } = parseSvgPathEndpoints(d);
      return {
        d,
        start: { x: toPct(start.x), y: toPct(start.y) },
        end: { x: toPct(end.x), y: toPct(end.y) },
        startRaw: start,
        endRaw: end,
        strokeNumber: idx + 1,
      };
    });
  }

  // Multi-character glyph (e.g. 2-char yoon like きゃ / シュ): compose side-by-side inside 0..109
  const layoutSlots =
    chars.length === 2
      ? [
          { tx: 1, ty: 19, scale: 0.58 },
          { tx: 56, ty: 33, scale: 0.46 },
        ]
      : chars.map((_, idx) => ({
          tx: idx * (KANJIVG_VIEWBOX / chars.length),
          ty: 28,
          scale: 1 / chars.length,
        }));

  const resolved: ResolvedStroke[] = [];
  for (let cIdx = 0; cIdx < chars.length; cIdx++) {
    const ch = chars[cIdx];
    const paths = KANJIVG_STROKES[ch];
    if (!paths || paths.length === 0) continue;
    const slot = layoutSlots[cIdx];
    const transform = `translate(${slot.tx}, ${slot.ty}) scale(${slot.scale})`;

    for (const d of paths) {
      const { start, end } = parseSvgPathEndpoints(d);
      const startRaw = {
        x: slot.tx + start.x * slot.scale,
        y: slot.ty + start.y * slot.scale,
      };
      const endRaw = {
        x: slot.tx + end.x * slot.scale,
        y: slot.ty + end.y * slot.scale,
      };
      resolved.push({
        d,
        transform,
        start: { x: toPct(startRaw.x), y: toPct(startRaw.y) },
        end: { x: toPct(endRaw.x), y: toPct(endRaw.y) },
        startRaw,
        endRaw,
        strokeNumber: resolved.length + 1,
      });
    }
  }

  return resolved;
}

/**
 * Generates a concise directional calligraphy coaching tip from stroke start/end endpoints.
 */
export function describeStrokeDirection(start: Point2D, end: Point2D): string {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const dist = Math.hypot(dx, dy);

  if (dist < 14) {
    return 'Short crisp stroke or dot — press lightly and release cleanly.';
  }

  const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
  if (angleDeg >= -25 && angleDeg <= 25) {
    return 'Draw horizontally from left to right with a steady hand.';
  }
  if (angleDeg > 25 && angleDeg <= 65) {
    return 'Sweep diagonally down and to the right.';
  }
  if (angleDeg > 65 && angleDeg <= 115) {
    return 'Pull vertically downward from top to bottom.';
  }
  if (angleDeg > 115 && angleDeg <= 160) {
    return 'Sweep smoothly downward toward the lower-left.';
  }
  if (angleDeg < -25 && angleDeg >= -70) {
    return 'Sweep upward toward the upper-right.';
  }
  return 'Follow the curved stroke smoothly from the start dot to the tip.';
}
