"use client";

import { useId, useRef, type ReactNode } from "react";
import { useGSAP } from "@/lib/motion/gsap";

function ribbonPath(points: { x: number; y: number }[]) {
  return points.slice(1).reduce((path, point, index) => {
    const previous = points[index];
    const bend = (point.y - previous.y) * 0.46;
    return `${path} C ${previous.x} ${previous.y + bend} ${point.x} ${point.y - bend} ${point.x} ${point.y}`;
  }, `M ${points[0].x} ${points[0].y}`);
}

export function PortfolioRibbon({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const artwork = useRef<SVGSVGElement>(null);
  const mask = useRef<SVGUseElement>(null);
  const id = useId();

  useGSAP(() => {
    const element = root.current;
    const svg = artwork.current;
    const route = path.current;
    const reveal = mask.current;
    if (!element || !svg || !route || !reveal) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stops = [...element.querySelectorAll<HTMLElement>("[data-ribbon-stop]")];
    const samples = 120;
    let heights: number[] = [];
    let frame = 0;
    const update = () => {
      frame = 0;
      if (motion.matches) {
        reveal.setAttribute("stroke-dashoffset", "0");
        return;
      }
      if (!heights.length) return;
      const target = window.innerHeight * 0.69 - element.getBoundingClientRect().top;
      const next = heights.findIndex((height) => height > target);
      const previous = Math.max(0, next - 1);
      const gap = heights[next] - heights[previous];
      const fraction = gap > 0 ? (target - heights[previous]) / gap : 0;
      const progress = next < 0 ? 1 : (previous + fraction) / samples;
      reveal.setAttribute("stroke-dashoffset", String(1 - progress));
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    const measure = () => {
      const bounds = element.getBoundingClientRect();
      const points = stops.map((stop) => {
        const rect = stop.getBoundingClientRect();
        return { x: rect.left - bounds.left + rect.width / 2, y: rect.top - bounds.top + rect.height / 2 };
      });
      const first = points[0];
      if (!first || !bounds.width || !bounds.height) return;
      svg.setAttribute("viewBox", `0 0 ${bounds.width} ${bounds.height}`);
      route.setAttribute("d", ribbonPath([{ x: first.x, y: 0 }, ...points]));
      const length = route.getTotalLength();
      heights = Array.from({ length: samples + 1 }, (_, index) => route.getPointAtLength((index / samples) * length).y);
      schedule();
    };

    const observer = new ResizeObserver(measure);
    observer.observe(element);
    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    motion.addEventListener("change", schedule);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motion.removeEventListener("change", schedule);
      observer.disconnect();
    };
  }, { scope: root });

  return (
    <div ref={root} className="portfolio-path">
      <svg ref={artwork} className="portfolio-ribbon" aria-hidden="true" preserveAspectRatio="none">
        <defs>
          <path ref={path} id={`${id}-route`} pathLength={1} />
          <linearGradient id={`${id}-ribbon`} x2="0%" y2="100%">
            <stop stopColor="#fdbb63" />
            <stop offset=".44" stopColor="#df7141" />
            <stop offset=".7" stopColor="#ffaa58" />
            <stop offset="1" stopColor="#ffe0a2" />
          </linearGradient>
          <pattern id={`${id}-code`} width={132} height={40} patternUnits="userSpaceOnUse">
            <rect width={132} height={40} fill="#17100f" />
            <text x="3" y="10">01+ A7:: 01[ ]F</text>
            <text x="10" y="23">D0* {"{01}"} C4=-0</text>
            <text x="-2" y="36">+A1 == 9F *20</text>
          </pattern>
          <mask id={`${id}-progress`} maskUnits="userSpaceOnUse" x="0%" y="0%" width="100%" height="100%">
            <use ref={mask} href={`#${id}-route`} className="portfolio-ribbon-mask" stroke="white" strokeDasharray="1 1" strokeDashoffset="0" />
          </mask>
        </defs>
        <use href={`#${id}-route`} className="portfolio-ribbon-track" />
        <g mask={`url(#${id}-progress)`}>
          <use href={`#${id}-route`} className="portfolio-ribbon-edge" stroke={`url(#${id}-ribbon)`} />
          <use href={`#${id}-route`} className="portfolio-ribbon-body" stroke={`url(#${id}-code)`} />
        </g>
      </svg>
      {children}
    </div>
  );
}
