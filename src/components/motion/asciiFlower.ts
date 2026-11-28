import { ankaa, phoenixEdges, phoenixStars } from "./phoenix";

const OUTER_RADIUS = 3.22;
const TAU = Math.PI * 2;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const CHARACTERS = ".:+*x0123456789ABCDEF";
const LINK_CHARACTERS = ".:-+=01";
const GOLD = ["#ad531e", "#e88a31", "#ffc46e", "#ffe9b7", "#fff6dd"];
export const SUN_OPEN_AT = 0.58;

type PhoenixFrame = {
  x: number;
  y: number;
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

function constellationLayout(count: number) {
  return Array.from({ length: count }, (_, index) => {
    const seed = noise(41 + index * 3.17);
    const variation = noise(23 + index * 1.91);
    const angle = (index * GOLDEN_ANGLE) % TAU - Math.PI;
    const ratio = index / count;
    let x: number;
    let y: number;
    let brightness: number;

    if (ratio < 0.30) {
      const [from, to] = phoenixEdges[index % phoenixEdges.length];
      x = from.x + (to.x - from.x) * seed;
      y = from.y + (to.y - from.y) * seed;
      brightness = 0.09 + variation * 0.16;
    } else if (ratio < 0.53) {
      const star = phoenixStars[index % phoenixStars.length];
      const radius = 0.08 + seed * 0.39;
      x = star.x + Math.cos(angle) * radius;
      y = star.y + Math.sin(angle) * radius;
      brightness = 0.20 + variation * 0.41;
    } else {
      const radius = Math.sqrt(seed);
      x = Math.cos(angle) * radius * 4;
      y = Math.sin(angle) * radius * 2.85;
      brightness = 0.09 + variation ** 3 * 0.42;
    }

    return { angle: Math.atan2(y, x), x, y, brightness };
  }).sort((a, b) => a.angle - b.angle);
}

function drawConstellation(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  columnWidth: number,
  morph: number,
  travel: number,
  starFade: number,
) {
  const appeared = smooth((morph - 0.43) / 0.45);
  if (!appeared || !starFade || size <= 0) return;

  const opacity = appeared * starFade * (1 - smooth(travel / 0.82));
  context.fillStyle = GOLD[2];
  for (let index = 0; index < phoenixEdges.length; index++) {
    const [from, to] = phoenixEdges[index];
    const dx = (to.x - from.x) * size;
    const dy = (to.y - from.y) * size;
    const steps = Math.floor(Math.hypot(dx, dy) / columnWidth);
    const progress = smooth((morph - 0.43 - (index / phoenixEdges.length) * 0.23) / 0.28);
    for (let step = 1; step < steps; step++) {
      const t = step / steps;
      const visible = smooth((progress - t) * steps);
      if (!visible) continue;
      const seed = noise(index * 89 + step * 31);
      context.globalAlpha = opacity * visible * (0.67 + seed * 0.28);
      context.fillText(
        LINK_CHARACTERS[Math.floor(seed * LINK_CHARACTERS.length)],
        x + from.x * size + dx * t,
        y + from.y * size + dy * t,
      );
    }
  }

  for (const star of phoenixStars) {
    const brightness = (5 - star.magnitude) / 3;
    context.globalAlpha = star.isAnkaa ? appeared * starFade : opacity * (0.65 + brightness * 0.35);
    context.fillStyle = star.isAnkaa ? GOLD[4] : GOLD[3];
    context.fillText(
      star.isAnkaa ? "{*}" : "*",
      x + star.x * size,
      y + star.y * size,
    );
  }
}

function noise(value: number) {
  const n = Math.sin(value * 127.1) * 43758.5453;
  return n - Math.floor(n);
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
  let columnWidth = 0;
  let glyphs: Glyph[] = [];
  let stars = constellationLayout(0);
  let lastFrame = -Infinity;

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
      columnWidth = context.measureText("0").width * 1.24;
      glyphs = shapeGlyphs(scale, columnWidth, fontSize * 0.89).sort((a, b) => a.angle - b.angle);
      stars = constellationLayout(glyphs.length);
      lastFrame = -Infinity;
    },

    draw(time: number, formation: number, exit: number, phoenix?: PhoenixFrame) {
      // Keep the moving glyphs and CSS aperture on the same frame during the transition.
      if (!phoenix && exit === 0 && time - lastFrame < 1 / 32) return;
      lastFrame = time;
      context.clearRect(0, 0, width, height);

      const morph = phoenix ? smooth(phoenix.morph) : 0;
      const travel = phoenix ? smooth((phoenix.reveal - 0.11) / (SUN_OPEN_AT - 0.11)) : 0;
      const starFade = phoenix ? 1 - smooth((phoenix.reveal - 0.60) / 0.38) : 1;
      const glyphFade = 1 - smooth(travel / 0.9);
      const glyphScale = scale * (1 - 0.68 * travel);
      // Ankaa stays the pivot as the star chart moves to the sun in the footage.
      const centerX = phoenix ? width / 2 + (phoenix.x - ankaa.x * glyphScale - width / 2) * travel : width / 2;
      const centerY = phoenix ? height / 2 + (phoenix.y - ankaa.y * glyphScale - height / 2) * travel : height / 2;
      const curl = Math.sin(morph * Math.PI) * 0.29;
      const rotationX = Math.cos(curl);
      const rotationY = Math.sin(curl);
      const exitSpread = exit ** 2;
      const burstDistance = Math.hypot(width, height) * 0.42;
      const wave = time * 1.6;
      const seedLight = 0.7 * (1 - smooth(formation / 0.27));

      for (let index = 0; glyphFade > 0 && index < glyphs.length; index++) {
        const glyph = glyphs[index];
        if (formation < glyph.threshold) continue;
        const visible = smooth((formation - glyph.threshold) / 0.022);
        if (!visible) continue;
        const { x, y, depth, seed, accent } = glyph;
        const angle = glyph.angle + exitSpread * (seed - 0.5);
        const burst = exitSpread * burstDistance * (0.2 + seed);
        const flicker = 0.5 + 0.5 * Math.sin(wave * (1 + seed * 2) - glyph.radius * 2 + seed * 20);
        const flowerBrightness = 0.21 + depth * 0.27 + accent * 0.44 + flicker * 0.12 + seedLight * Math.exp(-glyph.radius * 3);
        const star = stars[index];
        const starBrightness = star.brightness + flicker * 0.07;
        const pulse = curl * 0.32 * Math.exp(-((glyph.radius - morph * OUTER_RADIUS) ** 2) * 2);
        const brightness = Math.min(1, flowerBrightness * (1 - morph) + starBrightness * morph + pulse);
        const fade = glyphFade * (1 - smooth((exit - 0.22 - seed * 0.23) / 0.53));
        const glyphX = x + (star.x - x) * morph;
        const glyphY = y + (star.y - y) * morph;
        context.globalAlpha = visible * fade * brightness;
        context.fillStyle = GOLD[Math.min(4, Math.floor((brightness + exit * 0.23) * 4.2))];
        const change = visible < 1 || exit > 0.05 || (morph > 0.08 && morph < 0.95);
        const pick = change ? noise(seed * 857 + Math.floor(time * (5 + seed * 8))) : seed;
        const character = glyph.radius === 0 && morph === 0 ? "+" : CHARACTERS[Math.floor(pick * CHARACTERS.length)];
        context.fillText(
          character,
          centerX + (glyphX * rotationX - glyphY * rotationY) * glyphScale + Math.cos(angle) * burst,
          centerY + (glyphX * rotationY + glyphY * rotationX) * glyphScale + Math.sin(angle) * burst,
        );
      }

      drawConstellation(context, centerX, centerY, glyphScale, columnWidth, morph, travel, starFade);
      context.globalAlpha = 1;
    },
  };
}
