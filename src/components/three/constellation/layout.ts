import type { ConstellationSkill, SkillGroup } from "./types";

export const GROUP_COLORS: Record<SkillGroup, string> = {
  ai: "#ffb04f",
  build: "#ffe4a1",
  business: "#ff8b55",
};

export const GROUP_TAILWIND: Record<SkillGroup, string> = {
  ai: "bg-sun",
  build: "bg-gold",
  business: "bg-coral",
};

const WIDE_CENTERS: Record<SkillGroup, [number, number]> = {
  ai: [0.16, 1],
  build: [-2.45, -0.85],
  business: [2.45, -0.85],
};

const NARROW_CENTERS: Record<SkillGroup, [number, number]> = {
  ai: [-0.18, 2.1],
  build: [0.62, 0],
  business: [-0.34, -2.1],
};

export type LayoutNode = {
  skill: ConstellationSkill;
  index: number;
  position: [number, number, number];
  radius: number;
  color: string;
};

export type LayoutEdge = { a: number; b: number; projects: string[] };

const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return ((h >>> 0) % 1000) / 1000;
};

export const nodeRadius = (weight = 3) => 0.035 + Math.min(Math.max(weight, 1), 5) * 0.009;

export type LayoutOptions = { vertical?: boolean };

export function layoutSkills(skills: ConstellationSkill[], { vertical = false }: LayoutOptions = {}): { nodes: LayoutNode[]; edges: LayoutEdge[] } {
  const byGroup: Record<SkillGroup, ConstellationSkill[]> = { ai: [], build: [], business: [] };
  for (const s of skills) byGroup[s.group].push(s);

  const nodes: LayoutNode[] = [];
  (Object.keys(byGroup) as SkillGroup[]).forEach((group) => {
    const list = byGroup[group];
    const [centerX, centerY] = (vertical ? NARROW_CENTERS : WIDE_CENTERS)[group];
    const [width, height] = vertical
      ? [1.37, 0.84]
      : group === "ai" ? [1.85, 0.97] : [1.12, 0.82];

    list.forEach((skill, i) => {
      const seed = hash(skill.id);
      const theta = i * Math.PI * (3 - Math.sqrt(5)) + (group === "build" ? 0.6 : 0);
      const radius = Math.sqrt((i + 0.3) / Math.max(1, list.length - 0.45));
      const px = centerX + Math.cos(theta) * width * radius;
      const py = centerY + Math.sin(theta) * height * radius;
      const pz = (seed - 0.5) * 0.95;
      nodes.push({
        skill,
        index: skills.indexOf(skill),
        position: [px, py, pz],
        radius: nodeRadius(skill.weight),
        color: GROUP_COLORS[group],
      });
    });
  });
  nodes.sort((a, b) => a.index - b.index);

  const edges: LayoutEdge[] = [];
  for (let a = 0; a < skills.length; a++) {
    for (let b = a + 1; b < skills.length; b++) {
      const sa = new Set((skills[a].relatedProjects ?? []).map((p) => p.slug));
      const shared = (skills[b].relatedProjects ?? []).filter((p) => sa.has(p.slug)).map((p) => p.slug);
      if (shared.length) edges.push({ a, b, projects: shared });
    }
  }
  return { nodes, edges };
}

export const skillsAreLinked = (edges: LayoutEdge[], a: number, b: number) =>
  edges.some((e) => (e.a === a && e.b === b) || (e.a === b && e.b === a));
