"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { markHomeSceneReady } from "@/lib/motion/homeReadiness";
import { canUseWebGL, useWebGL } from "../useWebGL";
import { ActivityPause } from "../ActivityPause";
import { Canvas } from "@react-three/fiber";
import { ConstellationScene } from "./ConstellationScene";
import { GROUP_TAILWIND, layoutSkills } from "./layout";
import { CANVAS_HEIGHT } from "./sizes";
import { SkillsConstellationFallback } from "./SkillsConstellationFallback";
import { resolveProjectHref, type SkillsConstellationProps } from "./types";
import "./constellation.css";

function useMediaQuery(query: string, fallback = false) {
  const [matches, setMatches] = useState(fallback);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [query]);
  return matches;
}

const noopHover = () => {};
const groups = ["ai", "build", "business"] as const;

export function SkillsConstellation({
  skills,
  labels,
  projectHref,
  projectBasePath,
  reducedMotion,
  className = "",
}: SkillsConstellationProps) {
  const href = resolveProjectHref(projectHref, projectBasePath);
  const container = useRef<HTMLDivElement>(null);
  const resumeTimer = useRef<number | null>(null);
  const labelRefs = useRef<(HTMLElement | null)[]>([]);
  const [hovered, setHovered] = useState<number | null>(null);
  const [focused, setFocused] = useState<number | null>(null);
  const [pinned, setPinned] = useState<number | null>(null);
  const [interacting, setInteracting] = useState(false);
  const [visible, setVisible] = useState(true);
  const webgl = useWebGL();

  const prefersReduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const mobile = useMediaQuery("(max-width: 767px)");
  const touch = useMediaQuery("(pointer: coarse)");
  const reduced = reducedMotion ?? prefersReduced;

  useEffect(() => {
    if (!canUseWebGL() || (reduced && window.matchMedia("(max-width: 767px)").matches)) {
      markHomeSceneReady("skills");
    }
  }, [reduced]);

  const { nodes, edges } = useMemo(() => layoutSkills(skills, { vertical: mobile }), [skills, mobile]);
  const activeIndex = pinned ?? hovered ?? focused;
  const active = activeIndex !== null ? skills[activeIndex] : null;
  const linked = useMemo(() => {
    const set = new Set<number>();
    if (activeIndex === null) return set;
    for (const e of edges) {
      if (e.a === activeIndex) set.add(e.b);
      if (e.b === activeIndex) set.add(e.a);
    }
    return set;
  }, [edges, activeIndex]);

  useEffect(() => {
    const el = container.current;
    if (!el) return;
    let inView = true;
    let tabVisible = document.visibilityState === "visible";
    const apply = () => setVisible(inView && tabVisible);
    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        apply();
      },
      { threshold: 0.05 },
    );
    io.observe(el);
    const onVisibility = () => {
      tabVisible = document.visibilityState === "visible";
      apply();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [webgl, mobile, reduced]);

  useEffect(
    () => () => {
      if (resumeTimer.current) window.clearTimeout(resumeTimer.current);
      document.body.style.cursor = "";
    },
    [],
  );

  const onInteractStart = useCallback(() => {
    if (resumeTimer.current) window.clearTimeout(resumeTimer.current);
    setInteracting(true);
  }, []);
  const onInteractEnd = useCallback(() => {
    if (resumeTimer.current) window.clearTimeout(resumeTimer.current);
    resumeTimer.current = window.setTimeout(() => setInteracting(false), 2500);
  }, []);
  const onSelect = useCallback((index: number) => setPinned((p) => (p === index ? null : index)), []);

  if (!webgl || (reduced && mobile)) {
    return <SkillsConstellationFallback skills={skills} labels={labels} projectHref={href} className={className} />;
  }

  const autoRotate = !reduced && !interacting && activeIndex === null;
  const frameloop = !visible ? "never" : reduced ? "demand" : "always";
  const hint = (touch && labels.hintTouch) || labels.hint;

  return (
    <div ref={container} className={`grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(15rem,26%)] lg:items-stretch ${className}`}>
      <div className={`constellation-frame ${CANVAS_HEIGHT}`}>
        <div aria-hidden="true" className="constellation-register"><span /><span /></div>
        <div aria-hidden className="absolute inset-0 touch-pan-y">
          {webgl && (
            <Canvas
              dpr={[1, 1.5]}
              gl={{ alpha: true, antialias: !mobile, powerPreference: "low-power" }}
              orthographic
              camera={{ position: [0, 0, 12], near: 0.1, far: 60 }}
              frameloop={frameloop}
              onCreated={() => markHomeSceneReady("skills")}
              onPointerMissed={() => setPinned(null)}
              style={{ background: "transparent" }}
            >
              <ActivityPause frameloop={frameloop} />
              <ConstellationScene
                nodes={nodes}
                edges={edges}
                activeIndex={activeIndex}
                linked={linked}
                onHover={touch ? noopHover : setHovered}
                onSelect={onSelect}
                autoRotate={autoRotate}
                animate={!reduced}
                mobile={mobile}
                touch={touch}
                labelRefs={labelRefs}
                onInteractStart={onInteractStart}
                onInteractEnd={onInteractEnd}
              />
            </Canvas>
          )}
          {webgl && (
            <div className="constellation-labels" aria-hidden="true">
              {skills.map((skill, index) => (
                <span
                  key={skill.id}
                  ref={(el) => {
                    labelRefs.current[index] = el;
                  }}
                  data-active={activeIndex === index}
                  className="constellation-label"
                >
                  {skill.label}
                </span>
              ))}
            </div>
          )}
        </div>

        <ul className="absolute left-0 top-0 z-10 m-0 flex list-none flex-wrap gap-1 p-0">
          {skills.map((skill, index) => (
            <li key={skill.id}>
              <button
                type="button"
                aria-pressed={pinned === index}
                onFocus={() => setFocused(index)}
                onBlur={() => setFocused((f) => (f === index ? null : f))}
                onClick={() => onSelect(index)}
                className="sr-only rounded-full bg-umber px-4 py-2 font-mono text-label uppercase tracking-[0.14em] text-cream focus:not-sr-only focus:m-1 focus:inline-flex focus:min-h-11 focus:items-center focus:border focus:border-cream/20"
              >
                {skill.label}
                <span className="sr-only"> — {labels.groups[skill.group]}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <aside className="constellation-details relative flex min-h-64 flex-col justify-between">
        <p className="sr-only" aria-live="polite">
          {active ? (labels.status ?? "{skill} — {group}").replace("{skill}", active.label).replace("{group}", labels.groups[active.group]) : ""}
        </p>
        {active ? (
          <div>
            <span className="inline-flex items-center gap-2 font-mono text-label uppercase text-cream-dim">
              <span aria-hidden className={`size-2 rounded-full ${GROUP_TAILWIND[active.group]}`} />
              {labels.groups[active.group]}
            </span>
            <h3 className="mt-4 text-h3 font-medium">{active.label}</h3>
            {pinned !== null && labels.clear && (
              <button type="button" onClick={() => setPinned(null)} aria-label={labels.clear}
                className="absolute right-3 top-3 grid size-11 place-items-center rounded-full border border-gold/20 text-xl text-cream hover:border-gold hover:text-gold">
                ×
              </button>
            )}
            {active.description ? <p className="mt-2 max-w-md text-sm text-cream-muted">{active.description}</p> : null}
            {active.relatedProjects?.length ? (
              <div className="mt-8">
                <p className="font-mono text-label uppercase text-cream-dim">{labels.relatedProjects}</p>
                <ul className="mt-3 divide-y divide-cream/15 border-y border-cream/15">
                  {active.relatedProjects.map((p) => (
                    <li key={p.slug}>
                      <a
                        href={href(p.slug)}
                        className="group flex min-h-11 items-center justify-between gap-4 py-3 text-sm font-medium underline decoration-cream/30 underline-offset-4 transition-colors hover:text-gold hover:decoration-current"
                      >
                        {p.title}
                        <span aria-hidden className="transition-transform duration-300 ease-out-expo group-hover:translate-x-1">
                          →
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        ) : (
          <div>
            <p className="max-w-xs text-sm leading-relaxed text-cream-muted">{hint}</p>
            <div className="mt-5 space-y-4">
              {groups.map((group) => {
                const examples = skills
                  .map((skill, index) => ({ skill, index }))
                  .filter(({ skill }) => skill.group === group)
                  .slice(0, 2);
                return examples.length > 0 && (
                  <div key={group}>
                    <p className="flex items-center gap-2 font-mono text-label uppercase text-cream-dim">
                      <span aria-hidden className={`size-2 rounded-full ${GROUP_TAILWIND[group]}`} />
                      {labels.groups[group]}
                    </p>
                    <div className="mt-1 flex flex-wrap gap-x-4">
                      {examples.map(({ skill, index }) => (
                        <button
                          key={skill.id}
                          type="button"
                          onClick={() => onSelect(index)}
                          className="min-h-11 text-left text-sm font-medium text-cream underline decoration-gold/45 underline-offset-4 hover:text-gold"
                        >
                          {skill.label}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {active && <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2 font-mono text-label uppercase text-cream-dim">
          {groups.map((group) => (
            <li key={group} className="flex items-center gap-2">
              <span aria-hidden className={`size-2 rounded-full ${GROUP_TAILWIND[group]}`} />
              {labels.groups[group]}
            </li>
          ))}
        </ul>}
      </aside>
    </div>
  );
}
