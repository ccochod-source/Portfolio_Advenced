"use client";

import dynamic from "next/dynamic";
import { SceneLoadBoundary } from "../SceneLoadBoundary";
import { markHomeSceneReady } from "@/lib/motion/homeReadiness";
import { SkillsConstellationFallback } from "./SkillsConstellationFallback";
import { CANVAS_HEIGHT } from "./sizes";
import type { SkillsConstellationProps } from "./types";

const SkillsConstellation = dynamic(() => import("./SkillsConstellation").then((m) => m.SkillsConstellation), {
  ssr: false,
  loading: () => <div className={CANVAS_HEIGHT} aria-hidden />,
});

export function SkillsConstellationLazy(props: SkillsConstellationProps) {
  return (
    <SceneLoadBoundary
      fallback={<SkillsConstellationFallback {...props} />}
      onFailure={() => markHomeSceneReady("skills")}
    >
      <SkillsConstellation {...props} />
    </SceneLoadBoundary>
  );
}
