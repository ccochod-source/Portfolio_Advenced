"use client";

import { useEffect, useId, useRef } from "react";
import { HERO_VIDEO_ASSETS } from "@/lib/hero/assets";
import { MEDIA } from "@/lib/motion/ease";
import { startSiteAssetLoad } from "@/lib/motion/assetLoader";
import { markPageRevealed, markPreloaderActive } from "@/lib/motion/preloader";
import { getLenis, lockScroll, unlockScroll } from "@/lib/motion/scroll";
import { createAsciiFlower, smooth, SUN_OPEN_AT } from "./asciiFlower";

const MIN_PROGRESS_MS = 4600;
const SAFETY_TIMEOUT_MS = 45000;
const EXIT_DURATION_MS = 800;
const PHOENIX_MORPH_MS = 2250;
const SUN_REVEAL_MS = 1550;
const SUN_APERTURE_ASPECT = 0.72;
const MAX_EXIT_FRAME_MS = 34;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function heroSun(viewport: HTMLElement) {
  const video = document.querySelector<HTMLElement>("#hero [data-hero-video]");
  const format = video?.dataset.videoFormat;
  if (!video || (format !== "16x9" && format !== "9x16")) return null;

  // Project the source image's sun through the actual responsive crop and parallax.
  const { left, top, width, height } = video.getBoundingClientRect();
  const [u, v] = HERO_VIDEO_ASSETS[format].sun;
  const x = clamp(left + width * u, 0, viewport.clientWidth);
  const y = clamp(top + height * v, 0, viewport.clientHeight);
  const dx = Math.max(x, viewport.clientWidth - x);
  const dy = Math.max(y, viewport.clientHeight - y);
  // The inner transparent stop must reach the farthest corner before the curtain is removed.
  return { x, y, radius: Math.hypot(dx, dy / SUN_APERTURE_ASPECT) / 0.54 };
}

export type PreloaderProps = {
  label?: string;
  skipHint?: string;
  duration?: number;
  force?: boolean;
  storageKey?: string;
  onComplete?: () => void;
};

export const PRELOADER_INERT_ID = "page";

export function Preloader({
  label,
  skipHint,
  duration = MIN_PROGRESS_MS / 1000,
  force = false,
  onComplete,
}: PreloaderProps) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const callback = useRef(onComplete);

  useEffect(() => {
    callback.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const element = root.current;
    if (!element) return;

    const page = document.getElementById(PRELOADER_INERT_ID);
    const reduceQuery = window.matchMedia(MEDIA.reduce);
    const firstEffectMount = !window.__preloaderEffectMounted;
    window.__preloaderEffectMounted = true;
    let finished = false;
    let locked = false;
    let exiting = false;
    let exitElapsed = 0;
    let frame = 0;
    let removeListeners = () => {};
    let assetsReady = false;
    let holding = false;
    let progress = 0;
    let formation = 0;
    let sun: ReturnType<typeof heroSun> = null;
    let hiddenAt = 0;
    let startedAt = performance.now();
    let previousFrame = startedAt;

    const stopFrame = () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
      const drawingSurface = canvas.current;
      if (drawingSurface) drawingSurface.width = 1;
    };

    const scrollToTop = () => {
      getLenis()?.scrollTo(0, { immediate: true, force: true });
      window.scrollTo(0, 0);
    };

    const finish = (resetScroll = true) => {
      if (finished) return;
      if (resetScroll) scrollToTop();
      finished = true;
      removeListeners();
      stopFrame();
      if (locked) {
        unlockScroll();
        locked = false;
      }
      page?.removeAttribute("inert");
      element.dataset.state = "done";
      markPageRevealed();
      callback.current?.();
    };

    if (reduceQuery.matches) {
      finish(firstEffectMount);
      return;
    }
    if (window.__preloader === "done" && !force) {
      finish(false);
      return;
    }

    scrollToTop();
    element.style.removeProperty("--preloader-fade");
    delete element.dataset.reveal;
    element.dataset.state = "active";
    page?.setAttribute("inert", "");
    markPreloaderActive();
    lockScroll();
    locked = true;
    const siteAssets = startSiteAssetLoad();
    void siteAssets.done.then(() => {
      assetsReady = true;
    });
    startedAt = performance.now();
    previousFrame = startedAt;

    const flower = canvas.current && createAsciiFlower(canvas.current);
    if (flower) element.dataset.visual = "canvas";
    const onResize = () => {
      flower?.resize();
      if (sun) sun = heroSun(element) ?? sun;
    };
    onResize();

    const onReducedMotion = () => {
      if (reduceQuery.matches) finish();
    };

    reduceQuery.addEventListener("change", onReducedMotion);

    const startExit = (cinematic = false) => {
      if (exiting || finished) return;
      exiting = true;
      sun = cinematic && flower ? heroSun(element) : null;
      if (counter.current) counter.current.textContent = "100%";
      element.dataset.state = "exiting";
      if (sun) element.dataset.reveal = "morphing";
      else markPageRevealed();
    };

    const onPointerDown = () => {
      holding = true;
    };
    const onPointerUp = () => {
      holding = false;
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" || event.key === "Enter") {
        event.preventDefault();
        if (event.repeat) return;
        if (exiting) finish();
        else startExit();
      } else if (event.code === "Space") {
        event.preventDefault();
        holding = true;
      }
    };
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.code === "Space") holding = false;
    };
    const onVisibilityChange = () => {
      if (document.hidden) {
        if (!hiddenAt) hiddenAt = performance.now();
        if (frame) window.cancelAnimationFrame(frame);
        frame = 0;
      } else if (!finished && !frame) {
        const resumedAt = performance.now();
        if (hiddenAt) {
          const pausedFor = resumedAt - hiddenAt;
          startedAt += pausedFor;
          hiddenAt = 0;
        }
        previousFrame = resumedAt;
        frame = window.requestAnimationFrame(render);
      }
    };

    removeListeners = () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onPointerUp);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      reduceQuery.removeEventListener("change", onReducedMotion);
    };

    const render = (now: number) => {
      frame = 0;
      if (finished || document.hidden) return;
      const frameDelta = Math.max(0, (now - previousFrame) / 1000);
      previousFrame = now;

      const elapsed = now - startedAt;
      if (!exiting) {
        const minimumDuration = Math.max(MIN_PROGRESS_MS, duration * 1000);
        const phase = elapsed / minimumDuration;
        const target = Math.min(0.99, siteAssets.progress(), phase * (holding ? 1.5 : 1.1));
        const easing = 1 - Math.exp(-frameDelta * (holding ? 20 : 8));
        progress = Math.max(progress, progress + (target - progress) * easing);

        const formationTarget = Math.min(1, phase * (holding ? 1.8 : 1.15));
        formation = Math.max(formation, formation + (formationTarget - formation) * easing);

        if ((assetsReady && elapsed >= minimumDuration) || elapsed >= SAFETY_TIMEOUT_MS) {
          startExit(assetsReady);
        }
      }

      let exitComplete = false;
      if (exiting) {
        // A slow frame during asset decoding must not skip part of the reveal.
        exitElapsed += Math.min(frameDelta * 1000, MAX_EXIT_FRAME_MS);
      }
      if (sun) {
        const morph = Math.min(1, exitElapsed / PHOENIX_MORPH_MS);
        const reveal = clamp((exitElapsed - PHOENIX_MORPH_MS) / SUN_REVEAL_MS, 0, 1);
        if (reveal > SUN_OPEN_AT) {
          markPageRevealed();
          const opening = smooth((reveal - SUN_OPEN_AT) / (1 - SUN_OPEN_AT));
          const radius = 2 + sun.radius * opening;
          element.dataset.reveal = "sun";
          element.style.setProperty("--sun-origin", `${sun.x}px ${sun.y}px`);
          element.style.setProperty("--sun-aperture", `${radius}px ${radius * SUN_APERTURE_ASPECT}px`);
        }
        element.style.setProperty("--preloader-fade", String(smooth((reveal - 0.22) / 0.7)));
        flower?.draw(elapsed / 1000, formation, 0, { x: sun.x, y: sun.y, morph, reveal });
        exitComplete = reveal >= 1;
      } else if (exiting) {
        const quickExit = Math.min(1, exitElapsed / EXIT_DURATION_MS);
        element.style.setProperty("--preloader-fade", String(smooth((quickExit - 0.13) / 0.87)));
        flower?.draw(elapsed / 1000, formation, quickExit);
        exitComplete = quickExit >= 1;
      } else {
        if (counter.current) {
          const percent = `${String(Math.floor(progress * 100)).padStart(2, "0")}%`;
          if (counter.current.textContent !== percent) counter.current.textContent = percent;
        }
        flower?.draw(elapsed / 1000, formation, 0);
      }

      if (exitComplete) {
        finish();
        return;
      }
      frame = window.requestAnimationFrame(render);
    };

    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerUp, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onPointerUp);
    document.addEventListener("visibilitychange", onVisibilityChange);
    frame = window.requestAnimationFrame(render);

    return () => {
      removeListeners();
      stopFrame();
      if (!finished) {
        page?.removeAttribute("inert");
        if (locked) unlockScroll();
      }
    };
  }, [duration, force]);

  const script = `(function(){var e=document.getElementById(${JSON.stringify(id)});try{history.scrollRestoration="manual"}catch(_){}try{if(location.hash)history.replaceState(history.state,"",location.pathname+location.search)}catch(_){}try{window.scrollTo(0,0)}catch(_){}if(matchMedia(${JSON.stringify(MEDIA.reduce)}).matches||(!${force ? "true" : "false"}&&window.__preloader==="done")){if(e)e.setAttribute("data-state","done");window.__preloader="done"}else{window.__preloader="active"}})()`;

  return (
    <>
      <div ref={root} id={id} aria-hidden className="preloader" data-state="pending" suppressHydrationWarning>
        <canvas ref={canvas} className="preloader-canvas" />
        <span className="preloader-ember font-mono" aria-hidden>+</span>
        <div data-preloader-content className="preloader-content">
          <div data-preloader-meta className="preloader-meta font-mono text-label uppercase">
            <span>{label}</span>
            <span className="text-right opacity-70">{skipHint}</span>
          </div>
          <span ref={counter} className="preloader-counter font-mono text-label tabular-nums">
            00%
          </span>
        </div>
      </div>
      <script
        type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: script }}
      />
    </>
  );
}
