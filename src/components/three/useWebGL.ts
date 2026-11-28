"use client";

import { useSyncExternalStore } from "react";

const subscribeNoop = () => () => {};
let cached: boolean | null = null;

/** Probe once, then release the temporary context. */
export function canUseWebGL() {
  if (cached !== null) return cached;
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    cached = !!gl;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    cached = false;
  }
  return cached;
}

export function useWebGL() {
  return useSyncExternalStore(subscribeNoop, canUseWebGL, () => false);
}
