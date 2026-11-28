"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { OrbitControls, OrthographicCamera } from "@react-three/drei";
import * as THREE from "three";
import type { LayoutEdge, LayoutNode } from "./layout";



let glowTexture: THREE.CanvasTexture | null = null;
function getGlowTexture() {
  if (glowTexture) return glowTexture;
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.06, "rgba(255,255,255,0.95)");
  gradient.addColorStop(0.2, "rgba(255,255,255,0.22)");
  gradient.addColorStop(0.5, "rgba(255,255,255,0.04)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  glowTexture = new THREE.CanvasTexture(canvas);
  return glowTexture;
}

export type SceneProps = {
  nodes: LayoutNode[];
  edges: LayoutEdge[];
  activeIndex: number | null;
  linked: Set<number>;
  onHover: (index: number | null) => void;
  onSelect: (index: number) => void;
  autoRotate: boolean;
  animate: boolean;
  /** Narrow viewport: vertical layout, lighter geometry, fewer labels. */
  mobile: boolean;
  /** Coarse pointer: drag-to-rotate that leaves vertical page scrolling to the browser. */
  touch: boolean;
  labelRefs: RefObject<(HTMLElement | null)[]>;
  onInteractStart: () => void;
  onInteractEnd: () => void;
};

type NodeProps = {
  node: LayoutNode;
  state: "active" | "linked" | "dimmed" | "idle";
  segments: number;
  animate: boolean;
  onHover: (index: number | null) => void;
  onSelect: (index: number) => void;
};

function SkillNode({ node, state, segments, animate, onHover, onSelect }: NodeProps) {
  const group = useRef<THREE.Group>(null);
  const glow = useRef<THREE.Sprite>(null);
  const orbit = useRef<THREE.Mesh>(null);
  const texture = useMemo(() => getGlowTexture(), []);
  const color = useMemo(() => new THREE.Color(node.color), [node.color]);

  useFrame((_, delta) => {
    const g = group.current;
    if (!g) return;
    const k = animate ? 1 - Math.exp(-delta * 10) : 1;
    const targetScale = state === "active" ? 1.45 : state === "linked" ? 1.15 : state === "dimmed" ? 0.85 : 1;
    g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, targetScale, k));

    if (orbit.current) {
      const ring = orbit.current.material as THREE.MeshBasicMaterial;
      ring.opacity = THREE.MathUtils.lerp(ring.opacity, state === "active" ? 0.8 : state === "linked" ? 0.45 : 0.19, k);
    }
    if (glow.current) {
      const mat = glow.current.material as THREE.SpriteMaterial;
      const opacity = state === "active" ? 0.9 : state === "linked" ? 0.58 : state === "dimmed" ? 0.13 : 0.42;
      mat.opacity = THREE.MathUtils.lerp(mat.opacity, opacity, k);
    }
  });

  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onHover(node.index);
    document.body.style.cursor = "pointer";
  };
  const out = () => {
    onHover(null);
    document.body.style.cursor = "";
  };
  const click = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect(node.index);
  };

  return (
    <group ref={group} position={node.position}>
      <mesh onPointerOver={over} onPointerOut={out} onClick={click}>
        <sphereGeometry args={[0.4, 8, 8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <mesh>
        <sphereGeometry args={[node.radius, segments, segments]} />
        <meshBasicMaterial color={state === "active" ? "#fff2d4" : color} opacity={state === "dimmed" ? 0.34 : 1} transparent toneMapped={false} />
      </mesh>
      <mesh ref={orbit} raycast={() => {}}>
        <ringGeometry args={[node.radius * 1.8, node.radius * 1.94, 32]} />
        <meshBasicMaterial color={color} side={THREE.DoubleSide} transparent opacity={0.19} toneMapped={false} depthWrite={false} />
      </mesh>
      <sprite ref={glow} scale={node.radius * 17} raycast={() => {}}>
        <spriteMaterial map={texture} color={color} transparent opacity={0.7} depthWrite={false} toneMapped={false} blending={THREE.AdditiveBlending} />
      </sprite>
    </group>
  );
}

function edgeGeometry(nodes: LayoutNode[], edges: LayoutEdge[]) {
  const segments = 8;
  const positions = new Float32Array(edges.length * segments * 6);
  let offset = 0;
  edges.forEach(({ a, b }) => {
    const from = nodes[a].position;
    const to = nodes[b].position;
    const lift = Math.min(0.22, Math.abs(from[0] - to[0]) * 0.05 + 0.045);
    for (let index = 0; index < segments; index++) {
      for (const step of [index, index + 1]) {
        const t = step / segments;
        positions[offset++] = THREE.MathUtils.lerp(from[0], to[0], t);
        positions[offset++] = THREE.MathUtils.lerp(from[1], to[1], t) + lift * Math.sin(Math.PI * t);
        positions[offset++] = THREE.MathUtils.lerp(from[2], to[2], t);
      }
    }
  });
  return positions;
}

function Edges({ nodes, edges, activeIndex }: { nodes: LayoutNode[]; edges: LayoutEdge[]; activeIndex: number | null }) {
  const idle = useMemo(() => {
    const chosen = new Set<LayoutEdge>();
    const length = (edge: LayoutEdge) => {
      const [ax, ay] = nodes[edge.a].position;
      const [bx, by] = nodes[edge.b].position;
      return Math.hypot(ax - bx, ay - by);
    };

    nodes.forEach((node) => {
      const connected = edges.filter((edge) => edge.a === node.index || edge.b === node.index);
      const sameGroup = connected.filter((edge) => nodes[edge.a].skill.group === nodes[edge.b].skill.group);
      const candidates = sameGroup.length ? sameGroup : connected;
      candidates.sort((a, b) => (length(a) - length(b)) || (b.projects.length - a.projects.length));
      candidates.slice(0, 2).forEach((edge) => chosen.add(edge));
    });
    const crossGroup = edges.filter((edge) => nodes[edge.a].skill.group !== nodes[edge.b].skill.group);
    crossGroup.sort((a, b) => (b.projects.length - a.projects.length) || (length(a) - length(b)));
    crossGroup.slice(0, 3).forEach((edge) => chosen.add(edge));
    return edgeGeometry(nodes, [...chosen]);
  }, [nodes, edges]);

  const highlight = useMemo(() => edgeGeometry(nodes, activeIndex === null
    ? []
    : edges.filter((edge) => edge.a === activeIndex || edge.b === activeIndex)), [nodes, edges, activeIndex]);

  return (
    <>
      <lineSegments raycast={() => {}}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[idle, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color="#a87656" transparent opacity={activeIndex === null ? 0.47 : 0.15} depthWrite={false} />
      </lineSegments>
      {highlight.length > 0 && (
        <lineSegments raycast={() => {}}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[highlight, 3]} />
          </bufferGeometry>
          <lineBasicMaterial color="#ffc887" transparent opacity={0.86} depthWrite={false} toneMapped={false} />
        </lineSegments>
      )}
    </>
  );
}

type LabelProjectorProps = {
  nodes: LayoutNode[];
  world: RefObject<THREE.Group | null>;
  labelRefs: RefObject<(HTMLElement | null)[]>;
  activeIndex: number | null;
  linked: Set<number>;
  mobile: boolean;
};

type Box = { x: number; y: number; width: number; height: number };
type LabelCandidate = Box & { element: HTMLElement; active: boolean; visible: boolean; order: number };
const LABEL_MARGIN = 12;
const LABEL_GAP = 5;
const overlaps = (a: Box, b: Box) => a.x < b.x + b.width + LABEL_GAP && a.x + a.width + LABEL_GAP > b.x &&
  a.y < b.y + b.height + LABEL_GAP && a.y + a.height + LABEL_GAP > b.y;

function LabelProjector({ nodes, world, labelRefs, activeIndex, linked, mobile }: LabelProjectorProps) {
  const vector = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera, size }) => {
    const parent = world.current;
    if (!parent || size.width < 1 || size.height < 1) return;
    parent.updateWorldMatrix(true, false);
    camera.updateMatrixWorld();
    const candidates = nodes.flatMap<LabelCandidate>((node) => {
      const element = labelRefs.current[node.index];
      if (!element) return [];
      const active = activeIndex === node.index;
      const neighbor = linked.has(node.index);
      const weight = node.skill.weight ?? 3;
      const visible = active || neighbor || (activeIndex === null && (!mobile || weight >= 3));
      if (!visible) return [{ element, active, visible, x: 0, y: 0, width: 0, height: 0, order: Infinity }];
      vector.set(...node.position);
      parent.localToWorld(vector).project(camera);
      return [{
        element,
        active,
        visible,
        x: (vector.x * 0.5 + 0.5) * size.width,
        y: (-vector.y * 0.5 + 0.5) * size.height,
        width: element.offsetWidth,
        height: element.offsetHeight,
        order: (active ? 0 : neighbor ? 12 : 24) - weight,
      }];
    });
    const placed: Box[] = [];
    candidates.sort((a, b) => a.order - b.order);
    const limit = mobile ? 7 : 11;
    for (const { element, active, visible, x, y, width, height } of candidates) {
      if (!visible || placed.length >= limit) {
        element.style.opacity = "0";
        continue;
      }
      const gap = active ? 17 : 10;
      const positions = [
        { x: x - width / 2, y: y + gap },
        { x: x - width / 2, y: y - height - gap },
        { x: x + gap, y: y - height / 2 },
        { x: x - width - gap, y: y - height / 2 },
      ].map((position) => ({
        x: THREE.MathUtils.clamp(position.x, LABEL_MARGIN, size.width - width - LABEL_MARGIN),
        y: THREE.MathUtils.clamp(position.y, LABEL_MARGIN, size.height - height - LABEL_MARGIN),
        width, height,
      }));
      const box = positions.find((position) => !placed.some((other) => overlaps(position, other)));
      if (!box) {
        element.style.opacity = "0";
        continue;
      }
      placed.push(box);
      element.style.opacity = active ? "1" : "0.87";
      element.style.transform = `translate3d(${box.x.toFixed(1)}px, ${box.y.toFixed(1)}px, 0)`;
    }
  });
  return null;
}

function CameraRig({ nodes, mobile }: { nodes: LayoutNode[]; mobile: boolean }) {
  const { width, height } = useThree((state) => state.size);
  const pitchAllowance = mobile ? 0.21 : 0.28;
  const halfWidth = Math.max(1, ...nodes.map(({ position: [x, , z] }) => Math.hypot(x, z))) + 0.46;
  const halfHeight = Math.max(1, ...nodes.map(({ position: [x, y, z] }) => Math.abs(y) + pitchAllowance * Math.hypot(x, z))) + 0.46;
  const pad = mobile ? 24 : 38;
  const zoom = Math.min(Math.max(1, width - pad * 2) / (2 * halfWidth), Math.max(1, height - pad * 2) / (2 * halfHeight));

  return <OrthographicCamera makeDefault position={[0, 0, 12]} near={0.1} far={60} zoom={zoom} />;
}

/** Re-renders a `frameloop="demand"` canvas when the highlighted skill changes (reduced motion). */
function InvalidateOn({ value }: { value: unknown }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    invalidate();
  }, [value, invalidate]);
  return null;
}

type TouchRotateProps = {
  onRotate: (dx: number, dy: number) => void;
  onInteractStart: () => void;
  onInteractEnd: () => void;
};

const TOUCH_PITCH_LIMIT = 0.25;
const TOUCH_YAW_LIMIT = 0.72;

/**
 * Finger drag rotates the constellation. The canvas keeps `touch-action: pan-y`, so a vertical swipe scrolls the
 * page (the browser then cancels the pointer) and only horizontal / diagonal drags rotate; taps still select.
 */
function TouchRotate({ onRotate, onInteractStart, onInteractEnd }: TouchRotateProps) {
  const gl = useThree((s) => s.gl);
  const invalidate = useThree((s) => s.invalidate);
  const gesture = useRef<{ id: number; x: number; y: number; mode: "pending" | "rotate" | "scroll" } | null>(null);

  useEffect(() => {
    const el = gl.domElement;
    const down = (e: PointerEvent) => {
      if (!e.isPrimary || gesture.current) return;
      gesture.current = { id: e.pointerId, x: e.clientX, y: e.clientY, mode: "pending" };
    };
    const move = (e: PointerEvent) => {
      const g = gesture.current;
      if (!g || e.pointerId !== g.id) return;
      const dx = e.clientX - g.x;
      const dy = e.clientY - g.y;
      if (g.mode === "pending") {
        if (Math.hypot(dx, dy) < 8) return;
        if (Math.abs(dy) > Math.abs(dx) * 1.4) {
          g.mode = "scroll";
          return;
        }
        g.mode = "rotate";
        onInteractStart();
      }
      if (g.mode !== "rotate") return;
      g.x = e.clientX;
      g.y = e.clientY;
      onRotate(dx, dy);
      invalidate();
    };
    const up = (e: PointerEvent) => {
      const g = gesture.current;
      if (!g || e.pointerId !== g.id) return;
      if (g.mode === "rotate") onInteractEnd();
      gesture.current = null;
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, [gl, invalidate, onRotate, onInteractStart, onInteractEnd]);
  return null;
}

export function ConstellationScene({
  nodes,
  edges,
  activeIndex,
  linked,
  onHover,
  onSelect,
  autoRotate,
  animate,
  mobile,
  touch,
  labelRefs,
  onInteractStart,
  onInteractEnd,
}: SceneProps) {
  const world = useRef<THREE.Group>(null);
  const touchTarget = useRef({ yaw: 0, pitch: 0 });
  const segments = mobile ? 16 : 28;

  useFrame(({ clock }, delta) => {
    const g = world.current;
    if (!g) return;
    if (animate) {
      const t = clock.getElapsedTime();
      g.position.y = Math.sin(t * 0.53) * 0.065;
      g.rotation.z = Math.sin(t * 0.31) * 0.025;
      if (!touch && autoRotate) {
        g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, Math.sin(t * 0.38) * 0.22, 1 - Math.exp(-delta * 3));
      }
    }
    if (touch) {
      const target = touchTarget.current;
      const idleSwivel = autoRotate ? Math.sin(clock.getElapsedTime() * 0.35) * 0.17 : 0;
      const k = animate ? 1 - Math.exp(-delta * 6) : 1;
      g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, target.yaw + idleSwivel, k);
      g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, target.pitch, k);
    }
  });

  const onTouchRotate = (dx: number, dy: number) => {
    const target = touchTarget.current;
    target.yaw = THREE.MathUtils.clamp(target.yaw + dx * 0.008, -TOUCH_YAW_LIMIT, TOUCH_YAW_LIMIT);
    target.pitch = THREE.MathUtils.clamp(target.pitch + dy * 0.005, -TOUCH_PITCH_LIMIT, TOUCH_PITCH_LIMIT);
  };

  return (
    <>
      <CameraRig nodes={nodes} mobile={mobile} />
      <LabelProjector nodes={nodes} world={world} labelRefs={labelRefs} activeIndex={activeIndex} linked={linked} mobile={mobile} />
      <InvalidateOn value={activeIndex} />
      <group ref={world}>
        <Edges nodes={nodes} edges={edges} activeIndex={activeIndex} />
        {nodes.map((node) => {
          const state =
            activeIndex === null ? "idle" : activeIndex === node.index ? "active" : linked.has(node.index) ? "linked" : "dimmed";
          return (
            <SkillNode key={node.skill.id} node={node} state={state} segments={segments} animate={animate} onHover={onHover} onSelect={onSelect} />
          );
        })}
      </group>
      {touch ? (
        <TouchRotate onRotate={onTouchRotate} onInteractStart={onInteractStart} onInteractEnd={onInteractEnd} />
      ) : (
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          enableDamping
          dampingFactor={0.08}
          rotateSpeed={0.55}
          minAzimuthAngle={-0.65}
          maxAzimuthAngle={0.65}
          minPolarAngle={Math.PI / 2 - 0.25}
          maxPolarAngle={Math.PI / 2 + 0.25}
          onStart={onInteractStart}
          onEnd={onInteractEnd}
        />
      )}
    </>
  );
}
