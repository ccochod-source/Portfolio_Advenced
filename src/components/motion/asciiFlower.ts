import { kaizenMasks } from "./kaizen";
import { ankaa, phoenixEdges, phoenixStars } from "./phoenix";

const OUTER_RADIUS = 3.22;
const TAU = Math.PI * 2;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const CHARACTERS = ".:+*x0123456789ABCDEF";
const GOLD = ["#ad531e", "#e88a31", "#ffc46e", "#ffe9b7", "#fff6dd"];
const KAIZEN_HANDOFF = 0.26;
export const SUN_OPEN_AT = 0.58;

type PhoenixFrame = {
  x: number;
  y: number;
  kaizen: number;
  morph: number;
  reveal: number;
};

type Glyph = {
  x: number;
  y: number;
  depth: number;
  angle: number;
  radius: number;
  threshold: number;
  seed: number;
  accent: number;
};

type ConstellationPoint = {
  x: number;
  y: number;
  brightness: number;
  marker?: "*" | "{*}";
};

const circles = [{ x: 0, y: 0, ring: 0 }];
for (let q = -2; q <= 2; q++) {
  for (let r = -2; r <= 2; r++) {
    const ring = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r));
    if (ring === 0 || ring > 2) continue;
    circles.push({ x: q + r / 2, y: r * Math.sqrt(3) / 2, ring });
  }
}

export function smooth(value: number) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

function easeFlight(value: number) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * t * (t * (6 * t - 15) + 10);
}

function foldBetween(fromX: number, fromY: number, toX: number, toY: number, progress: number, tilt: number) {
  const x = fromX + (toX - fromX) * progress;
  const y = fromY + (toY - fromY) * progress;
  const fold = 16 * (progress * (1 - progress)) ** 2;
  // A narrow vertical fold carries the characters between the two silhouettes.
  return { x: x * (1 - 0.73 * fold) + y * tilt * fold, y: y * (1 - 0.29 * fold), fold };
}

function constellationLayout(count: number) {
  const points: ConstellationPoint[] = phoenixStars.map(({ x, y, magnitude, isAnkaa }) => ({
    x,
    y,
    brightness: isAnkaa ? 1 : 0.83 + (5 - magnitude) * 0.06,
    marker: isAnkaa ? "{*}" : "*",
  }));

  // Reserve a destination for each star and for each character along the connections.
  for (const [from, to] of phoenixEdges) {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const steps = Math.ceil(Math.hypot(dx, dy) / 0.10);
    for (let step = 1; step < steps; step++) {
      const t = step / steps;
      points.push({ x: from.x + dx * t, y: from.y + dy * t, brightness: 0.76 });
    }
  }

  const dustCount = count - points.length;
  for (let index = 0; index < dustCount; index++) {
    const seed = noise(41 + index * 3.17);
    const variation = noise(23 + index * 1.91);
    const angle = (index * GOLDEN_ANGLE) % TAU;
    if (index < dustCount * 0.30) {
      const star = phoenixStars[index % phoenixStars.length];
      const radius = 0.08 + seed * 0.45;
      points.push({
        x: star.x + Math.cos(angle) * radius,
        y: star.y + Math.sin(angle) * radius,
        brightness: 0.12 + variation * 0.21,
      });
    } else {
      const radius = Math.sqrt(seed);
      points.push({
        x: Math.cos(angle) * radius * 4,
        y: Math.sin(angle) * radius * 2.85,
        brightness: 0.05 + variation ** 3 * 0.35,
      });
    }
  }
  return points.sort((a, b) => Math.atan2(a.y, a.x) - Math.atan2(b.y, b.x));
}

function noise(value: number) {
  const n = Math.sin(value * 127.1) * 43758.5453;
  return n - Math.floor(n);
}

const kaizenGlyphs = kaizenMasks.flatMap((mask, index) => {
  const rows = mask.split("\n");
  return rows.flatMap((line, row) => Array.from(line).flatMap((cell, column) => {
    if (cell !== "#") return [];
    const seed = noise(45 + index * 211 + row * 151 + column * 79);
    const x = (column + 0.5) / line.length - 0.5;
    const y = (row + 0.5) / rows.length - 0.5 + (index - 0.5) * 1.12;
    const threshold = 0.035 + index * 0.28 + row / rows.length * 0.16 + seed * 0.045;
    return [{ x, y, angle: Math.atan2(y, x), seed, threshold }];
  }));
}).sort((a, b) => a.angle - b.angle);
const kaizenStars = constellationLayout(kaizenGlyphs.length);

function drawKaizen(
  context: CanvasRenderingContext2D,
  sources: Glyph[],
  { x, y, size, starScale, time, appearance, morph, sunTravel, starFade }: {
    x: number;
    y: number;
    size: number;
    starScale: number;
    time: number;
    appearance: number;
    morph: number;
    sunTravel: number;
    starFade: number;
  },
) {
  if (appearance <= 0 || starFade <= 0) return;

  context.save();
  context.font = `600 ${size / 25}px ui-monospace, Menlo, Consolas, monospace`;
  const chartFade = starFade * (1 - smooth(sunTravel / 0.82));
  for (let index = 0; index < kaizenGlyphs.length; index++) {
    const star = kaizenStars[index];
    const fade = star.marker === "{*}" ? starFade : chartFade;
    if (!fade) continue;
    const glyph = kaizenGlyphs[index];
    const source = sources[index];
    const { seed, threshold } = glyph;
    const elapsed = appearance - threshold;
    const entered = smooth(elapsed / KAIZEN_HANDOFF);
    if (!entered) continue;

    const arrival = easeFlight(elapsed / 0.41);
    const kanjiX = glyph.x * size;
    const kanjiY = (glyph.y - 0.06) * size;
    const departure = 0.035 + (glyph.y + 1.06) * 0.092 + (glyph.x + 0.5) * 0.045 + seed * 0.05;
    const flight = easeFlight((morph - departure) / 0.60);
    const position = flight > 0
      ? foldBetween(kanjiX, kanjiY, star.x * starScale, star.y * starScale, flight, 0.17)
      : foldBetween(source.x * starScale, source.y * starScale, kanjiX, kanjiY, arrival, -0.12);
    const settle = smooth((flight - 0.65) / 0.35);
    const kanjiBrightness = 0.57 + seed * 0.43;
    const brightness = Math.min(1, kanjiBrightness + (star.brightness - kanjiBrightness) * settle + position.fold * 0.13);
    const flicker = 1 - settle * 0.08 * (0.5 + 0.5 * Math.sin(time * (1.6 + seed * 2) + seed * 20));
    const opacity = entered * brightness * fade * flicker;
    const character = CHARACTERS[Math.floor(source.seed * CHARACTERS.length)];
    const markerOpacity = star.marker ? smooth((flight - 0.9) / 0.1) : 0;
    if (markerOpacity < 1) {
      context.globalAlpha = opacity * (1 - markerOpacity);
      context.fillStyle = GOLD[seed > 0.83 ? 4 : seed > 0.30 ? 3 : 2];
      context.fillText(character, x + position.x, y + position.y);
    }
    if (star.marker && markerOpacity > 0) {
      context.globalAlpha = opacity * markerOpacity;
      context.fillStyle = star.marker === "{*}" ? GOLD[4] : GOLD[3];
      context.fillText(star.marker, x + position.x, y + position.y);
    }
  }
  context.restore();
}

function shapeGlyphs(scale: number, columnWidth: number, lineHeight: number) {
  const glyphs: Glyph[] = [];
  const columns = Math.ceil((OUTER_RADIUS * scale) / columnWidth);
  const rows = Math.ceil((OUTER_RADIUS * scale) / lineHeight);
  for (let row = -rows; row <= rows; row++) {
    for (let column = -columns; column <= columns; column++) {
      const x = (column * columnWidth) / scale;
      const y = (row * lineHeight) / scale;
      const radius = Math.hypot(x, y);
      const seed = noise(row * 151 + column * 79);
      let distance = Math.abs(radius - OUTER_RADIUS);
      let depth = 0.35;

      for (const circle of circles) {
        const dx = x - circle.x;
        const dy = y - circle.y;
        const gap = Math.abs(Math.hypot(dx, dy) - 1);
        if (gap >= distance) continue;
        distance = gap;
        depth = 1 - circle.ring * 0.2;
      }

      const strokeWidth = ((depth < 0.4 ? 0.5 : 0.61) * lineHeight) / scale;
      if (distance > strokeWidth) continue;
      glyphs.push({
        x,
        y,
        depth,
        angle: Math.atan2(y, x),
        radius,
        // Let the characters appear one at a time along the outward-moving front.
        threshold: Math.min(0.975, (radius / OUTER_RADIUS) * 0.935 + seed * 0.027),
        seed,
        accent: 1 - distance / strokeWidth,
      });
    }
  }
  return glyphs;
}

export function createAsciiFlower(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d");
  if (!context) return null;

  let width = 0;
  let height = 0;
  let scale = 0;
  let pixelRatio = 0;
  let glyphs: Glyph[] = [];
  let kaizenSources: Glyph[] = [];
  let kaizenDepartures: number[] = [];

  return {
    resize() {
      const nextWidth = canvas.clientWidth;
      const nextHeight = canvas.clientHeight;
      const nextRatio = Math.min(window.devicePixelRatio || 1, 2);
      if (width === nextWidth && height === nextHeight && pixelRatio === nextRatio) return;
      width = nextWidth;
      height = nextHeight;
      pixelRatio = nextRatio;
      canvas.width = Math.max(1, Math.round(width * pixelRatio));
      canvas.height = Math.max(1, Math.round(height * pixelRatio));
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      context.textAlign = "center";
      context.textBaseline = "middle";
      const diameter = Math.min(width * 0.77, height * 0.64, 470);
      scale = diameter / (2 * OUTER_RADIUS);
      const fontSize = Math.max(7, Math.min(11, diameter / 43));
      context.font = `500 ${fontSize}px ui-monospace, Menlo, Consolas, monospace`;
      const columnWidth = context.measureText("0").width * 1.24;
      glyphs = shapeGlyphs(scale, columnWidth, fontSize * 0.89).sort((a, b) => a.angle - b.angle);
      kaizenDepartures = glyphs.map(({ y, radius, seed }) => (
        0.24 + (y > 0 ? 0.17 : 0) + 0.09 * (1 - radius / OUTER_RADIUS) + seed * 0.08
      ));
      // Both layouts are ordered by angle so each stroke gathers characters from its side of the flower.
      kaizenSources = glyphs.length === 0 ? [] : kaizenGlyphs.map(({ threshold }, index) => {
        const sourceIndex = Math.floor((index + 0.5) / kaizenGlyphs.length * glyphs.length);
        kaizenDepartures[sourceIndex] = Math.min(kaizenDepartures[sourceIndex], threshold);
        return glyphs[sourceIndex];
      });
    },

    draw(time: number, formation: number, exit: number, phoenix?: PhoenixFrame) {
      context.clearRect(0, 0, width, height);

      const kaizen = phoenix?.kaizen ?? 0;
      const morph = phoenix?.morph ?? 0;
      const travel = phoenix ? smooth((phoenix.reveal - 0.11) / (SUN_OPEN_AT - 0.11)) : 0;
      const starFade = phoenix ? 1 - smooth((phoenix.reveal - 0.60) / 0.38) : 1;
      const glyphScale = scale * (1 - 0.68 * travel);
      // Ankaa stays the pivot as the star chart moves to the sun in the footage.
      const centerX = phoenix ? width / 2 + (phoenix.x - ankaa.x * glyphScale - width / 2) * travel : width / 2;
      const centerY = phoenix ? height / 2 + (phoenix.y - ankaa.y * glyphScale - height / 2) * travel : height / 2;
      const exitSpread = exit ** 2;
      const burstDistance = Math.hypot(width, height) * 0.42;
      const wave = time * 1.6;
      const seedLight = 0.7 * (1 - smooth(formation / 0.27));

      for (let index = 0; kaizen < 1 && index < glyphs.length; index++) {
        const glyph = glyphs[index];
        if (formation < glyph.threshold) continue;
        const visible = smooth((formation - glyph.threshold) / 0.022);
        if (!visible) continue;
        const departure = smooth((kaizen - kaizenDepartures[index]) / KAIZEN_HANDOFF);
        const flowerFade = 1 - departure;
        if (!flowerFade) continue;
        const { x, y, depth, seed, accent } = glyph;
        const angle = glyph.angle + exitSpread * (seed - 0.5);
        const burst = exitSpread * burstDistance * (0.2 + seed);
        const flicker = 0.5 + 0.5 * Math.sin(wave * (1 + seed * 2) - glyph.radius * 2 + seed * 20);
        const brightness = Math.min(1, 0.21 + depth * 0.27 + accent * 0.44 + flicker * 0.12 + seedLight * Math.exp(-glyph.radius * 3));
        const fade = flowerFade * (1 - smooth((exit - 0.22 - seed * 0.23) / 0.53));
        context.globalAlpha = visible * fade * brightness;
        context.fillStyle = GOLD[Math.min(4, Math.floor((brightness + exit * 0.23) * 4.2))];
        const change = visible < 1 || exit > 0.05;
        const pick = change ? noise(seed * 857 + Math.floor(time * (5 + seed * 8))) : seed;
        const character = glyph.radius === 0 ? "+" : CHARACTERS[Math.floor(pick * CHARACTERS.length)];
        context.fillText(
          character,
          centerX + x * glyphScale + Math.cos(angle) * burst,
          centerY + y * glyphScale + Math.sin(angle) * burst,
        );
      }

      const kaizenSize = Math.min(width * 0.40, height * 0.28, 212);
      if (kaizenSources.length) {
        drawKaizen(context, kaizenSources, {
          x: centerX,
          y: centerY,
          size: kaizenSize,
          starScale: glyphScale,
          time,
          appearance: kaizen,
          morph,
          sunTravel: travel,
          starFade,
        });
      }
      context.globalAlpha = 1;
    },
  };
}
