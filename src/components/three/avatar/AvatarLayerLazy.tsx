"use client";

import dynamic from "next/dynamic";
import { markHomeSceneReady } from "@/lib/motion/homeReadiness";
import { SceneLoadBoundary } from "../SceneLoadBoundary";

const AvatarLayerDynamic = dynamic(() => import("./AvatarLayer").then((m) => m.AvatarLayer), {
  ssr: false,
  loading: () => null,
});

export function AvatarLayerLazy() {
  return (
    <SceneLoadBoundary onFailure={() => markHomeSceneReady("avatar")}>
      <AvatarLayerDynamic />
    </SceneLoadBoundary>
  );
}
