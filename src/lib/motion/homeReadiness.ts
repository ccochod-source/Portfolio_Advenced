export const homeScenes = ["gallery", "hero video", "skills", "avatar"] as const;
type HomeScene = (typeof homeScenes)[number];

const scenes = new Map<HomeScene, { ready: Promise<void>; complete: () => void }>();

function homeScene(scene: HomeScene) {
  const existing = scenes.get(scene);
  if (existing) return existing;
  const pending = Promise.withResolvers<void>();
  const entry = { ready: pending.promise, complete: pending.resolve };
  scenes.set(scene, entry);
  return entry;
}

export function waitForHomeScene(scene: HomeScene) {
  return homeScene(scene).ready;
}

export function markHomeSceneReady(scene: HomeScene) {
  homeScene(scene).complete();
}
