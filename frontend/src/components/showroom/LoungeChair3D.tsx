"use client";
// The showroom's 3D object: the Neem Lounge Armchair built from simple shapes (no model files).
// Scroll progress drives its pose (turn, explode, position); it also floats gently and leans toward the pointer.
import { ContactShadows, RoundedBox } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef, type ReactNode, type RefObject } from "react";
import { MathUtils, type Group } from "three";
import { caneWeave, woodGrain } from "@/components/room3d/textures";
import { poseAt } from "./story";

// Real size of the Neem Lounge Armchair: 78 × 80 × 88 cm.
const W = 0.78, D = 0.8, H = 0.88;
const SEAT = 0.4, ARM = 0.58;
const WOOD = "#b4804f";
const CUSHION = "#e9e1d3";
const PILLOW = "#6f7a45";

function Wood() {
  const t = useMemo(() => woodGrain(), []);
  return <meshStandardMaterial color={WOOD} roughness={0.55} map={t?.map ?? null} bumpMap={t?.bump ?? null} bumpScale={0.002} />;
}

/** A part that slides from its assembled place by `offset` × explode. */
function Part({ explode, offset, children }: { explode: RefObject<number>; offset: [number, number, number]; children: ReactNode }) {
  const g = useRef<Group>(null);
  useFrame(() => {
    const e = explode.current ?? 0;
    g.current?.position.set(offset[0] * e, offset[1] * e, offset[2] * e);
  });
  return <group ref={g}>{children}</group>;
}

function SideFrame({ side }: { side: 1 | -1 }) {
  const x = side * (W / 2 - 0.035);
  return (
    <group position={[x, 0, 0]}>
      {/* front leg, slightly raked */}
      <mesh position={[0, ARM / 2, D / 2 - 0.08]} rotation={[0.08, 0, 0]} castShadow>
        <boxGeometry args={[0.05, ARM, 0.05]} />
        <Wood />
      </mesh>
      {/* back leg, raked back to carry the backrest */}
      <mesh position={[0, (ARM - 0.04) / 2, -D / 2 + 0.12]} rotation={[-0.18, 0, 0]} castShadow>
        <boxGeometry args={[0.05, ARM - 0.04, 0.05]} />
        <Wood />
      </mesh>
      {/* angled arm */}
      <mesh position={[0, ARM, 0.02]} rotation={[0.07, 0, 0]} castShadow>
        <boxGeometry args={[0.075, 0.035, D - 0.04]} />
        <Wood />
      </mesh>
      {/* side stretcher */}
      <mesh position={[0, 0.16, 0]} castShadow>
        <boxGeometry args={[0.035, 0.035, D - 0.2]} />
        <Wood />
      </mesh>
    </group>
  );
}

function Chair({ progress, reduced }: { progress: RefObject<number>; reduced: boolean }) {
  const root = useRef<Group>(null);
  const explode = useRef(0);
  const aim = useRef(0.42);
  const cane = useMemo(() => caneWeave(), []);
  useFrame((state, dt) => {
    const g = root.current;
    if (!g) return;
    const pose = poseAt(progress.current ?? 0);
    const k = reduced ? 1000 : 4; // reduced motion: jump straight to each pose
    const wide = state.size.width / state.size.height > 1.1;
    explode.current = MathUtils.damp(explode.current, pose.explode, k, dt);
    g.position.x = MathUtils.damp(g.position.x, wide ? pose.x : 0, k, dt);
    const lean = reduced ? 0 : state.pointer.x * 0.18;
    g.rotation.y = MathUtils.damp(g.rotation.y, pose.turn + lean, k, dt);
    g.rotation.x = MathUtils.damp(g.rotation.x, reduced ? 0 : -state.pointer.y * 0.05, k, dt);
    g.position.y = reduced ? 0 : 0.03 + Math.sin(state.clock.elapsedTime * 1.1) * 0.025;
    const cam = state.camera;
    cam.position.x = 0;
    cam.position.y = MathUtils.damp(cam.position.y, pose.lift, k, dt);
    cam.position.z = MathUtils.damp(cam.position.z, wide ? pose.zoom : pose.zoom + 0.9, k, dt);
    aim.current = MathUtils.damp(aim.current, wide ? pose.aim : pose.aim - 0.55, k, dt); // narrow screens: chair sits in the top half, text card below
    cam.lookAt(0, aim.current, 0);
  });
  return (
    <group ref={root}>
      <Part explode={explode} offset={[-0.42, 0, 0]}>
        <SideFrame side={-1} />
      </Part>
      <Part explode={explode} offset={[0.42, 0, 0]}>
        <SideFrame side={1} />
      </Part>
      {/* seat rails */}
      <Part explode={explode} offset={[0, -0.12, 0]}>
        <mesh position={[0, SEAT - 0.07, D / 2 - 0.08]} castShadow>
          <boxGeometry args={[W - 0.1, 0.05, 0.04]} />
          <Wood />
        </mesh>
        <mesh position={[0, SEAT - 0.07, -D / 2 + 0.14]} castShadow>
          <boxGeometry args={[W - 0.1, 0.05, 0.04]} />
          <Wood />
        </mesh>
      </Part>
      {/* seat cushion */}
      <Part explode={explode} offset={[0, 0.5, 0.1]}>
        <RoundedBox args={[W - 0.12, 0.1, D - 0.26]} radius={0.035} smoothness={2} position={[0, SEAT, 0.02]} castShadow>
          <meshStandardMaterial color={CUSHION} roughness={0.95} />
        </RoundedBox>
      </Part>
      {/* woven cane back, raked */}
      <Part explode={explode} offset={[0, 0.28, -0.5]}>
        <group position={[0, SEAT + 0.27, -D / 2 + 0.07]} rotation={[-0.26, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[W - 0.12, H - SEAT - 0.06, 0.03]} />
            <Wood />
          </mesh>
          <mesh position={[0, 0, 0.017]}>
            <planeGeometry args={[W - 0.2, H - SEAT - 0.14]} />
            <meshStandardMaterial color="#e8d3ad" map={cane} roughness={0.85} />
          </mesh>
        </group>
      </Part>
      {/* back pillow */}
      <Part explode={explode} offset={[0, 0.42, 0.55]}>
        <RoundedBox args={[0.42, 0.28, 0.11]} radius={0.05} smoothness={2} position={[0, SEAT + 0.2, -D / 2 + 0.2]} rotation={[-0.26, 0, 0]} castShadow>
          <meshStandardMaterial color={PILLOW} roughness={0.9} />
        </RoundedBox>
      </Part>
    </group>
  );
}

export default function LoungeChair3D({ progress, reduced }: { progress: RefObject<number>; reduced: boolean }) {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0.75, 3.1], fov: 32 }} gl={{ antialias: true, powerPreference: "low-power" }}>
      <color attach="background" args={["#2A1A11"]} />
      <ambientLight intensity={0.45} />
      <directionalLight position={[-2.5, 3, 2.5]} intensity={1.6} color="#fff3e2" />
      <spotLight position={[2.2, 2.4, -2.2]} intensity={7} angle={0.6} penumbra={0.8} color="#D4AB55" />
      <pointLight position={[0, 0.6, 2]} intensity={1.2} color="#ffffff" />
      <Chair progress={progress} reduced={reduced} />
      <ContactShadows position={[0, -0.001, 0]} opacity={0.65} scale={4} blur={2.4} far={1.4} resolution={512} color="#000000" />
    </Canvas>
  );
}
