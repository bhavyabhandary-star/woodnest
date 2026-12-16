"use client";

// Storage furniture for the 3D product viewer: doors swing on their hinges and drawers slide out.
// Sizes come from the product (1 unit = 1 metre); the model sits on the floor, centred.
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { Box, Legs, Wood } from "./models";
import { METAL } from "./materials";

const T = 0.018; // panel thickness

/** Eases a group's rotation or position toward open/closed each frame, with a small stagger. */
export function useEase(open: boolean, delay: number, apply: (g: Group, t: number) => void) {
  const ref = useRef<Group>(null);
  const progress = useRef(0);
  const since = useRef<number | null>(null);
  useFrame((state, dt) => {
    const g = ref.current;
    if (!g) return;
    const now = state.clock.elapsedTime;
    if (open && since.current === null) since.current = now;
    if (!open) since.current = null;
    const target = open && since.current !== null && now - since.current >= delay ? 1 : 0;
    progress.current += (target - progress.current) * Math.min(1, dt * 4.5);
    // ease-in-out on top of the exponential approach
    const p = progress.current;
    apply(g, p * p * (3 - 2 * p));
  });
  return ref;
}

function Handle({ position, vertical = false }: { position: [number, number, number]; vertical?: boolean }) {
  return (
    <mesh position={position} castShadow>
      <boxGeometry args={vertical ? [0.012, 0.12, 0.014] : [0.1, 0.012, 0.014]} />
      <meshStandardMaterial color={METAL} metalness={0.7} roughness={0.3} />
    </mesh>
  );
}

/** A door hinged on its left or right edge. */
export function Door({ open, w, h, x, y, z, side, wood, delay = 0, glass = false }: { open: boolean; w: number; h: number; x: number; y: number; z: number; side: "left" | "right"; wood: string; delay?: number; glass?: boolean }) {
  const sign = side === "left" ? -1 : 1;
  const ref = useEase(open, delay, (g, t) => {
    g.rotation.y = sign * t * 1.75; // swings outward, towards the viewer
  });
  return (
    <group ref={ref} position={[x + (sign * w) / 2, y, z]}>
      <group position={[(-sign * w) / 2, 0, T / 2]}>
        {glass ? (
          <>
            {/* frame + glass */}
            <Box size={[w, 0.03, T]} position={[0, h / 2 - 0.015, 0]}><Wood colour={wood} /></Box>
            <Box size={[w, 0.03, T]} position={[0, -h / 2 + 0.015, 0]}><Wood colour={wood} /></Box>
            <Box size={[0.03, h, T]} position={[-w / 2 + 0.015, 0, 0]}><Wood colour={wood} /></Box>
            <Box size={[0.03, h, T]} position={[w / 2 - 0.015, 0, 0]}><Wood colour={wood} /></Box>
            <mesh>
              <boxGeometry args={[w - 0.06, h - 0.06, 0.004]} />
              <meshPhysicalMaterial color="#dfeae6" transparent opacity={0.25} roughness={0.05} />
            </mesh>
          </>
        ) : (
          <Box size={[w - 0.004, h - 0.004, T]} position={[0, 0, 0]} radius={0.004}><Wood colour={wood} rough={0.45} /></Box>
        )}
        <Handle position={[-sign * (w / 2 - 0.05), 0, T / 2 + 0.008]} vertical />
      </group>
    </group>
  );
}

/** A drawer that slides straight out. */
export function Drawer({ open, w, h, d, x, y, z, wood, delay = 0 }: { open: boolean; w: number; h: number; d: number; x: number; y: number; z: number; wood: string; delay?: number }) {
  const ref = useEase(open, delay, (g, t) => {
    g.position.z = z + t * d * 0.62;
  });
  return (
    <group ref={ref} position={[x, y, z]}>
      {/* front */}
      <Box size={[w - 0.006, h - 0.006, T]} position={[0, 0, T / 2]} radius={0.004}><Wood colour={wood} rough={0.45} /></Box>
      <Handle position={[0, 0, T + 0.008]} />
      {/* box behind the front, seen when pulled out */}
      <Box size={[w - 0.04, h * 0.7, 0.01]} position={[0, -h * 0.1, -d + 0.03]}><Wood colour={wood} rough={0.8} /></Box>
      <Box size={[0.01, h * 0.7, d - 0.03]} position={[-w / 2 + 0.025, -h * 0.1, -d / 2 + 0.015]}><Wood colour={wood} rough={0.8} /></Box>
      <Box size={[0.01, h * 0.7, d - 0.03]} position={[w / 2 - 0.025, -h * 0.1, -d / 2 + 0.015]}><Wood colour={wood} rough={0.8} /></Box>
      <Box size={[w - 0.04, 0.008, d - 0.03]} position={[0, -h * 0.45, -d / 2 + 0.015]}><meshStandardMaterial color="#e9dfcf" roughness={0.9} /></Box>
    </group>
  );
}

/** Open-fronted carcass: sides, top, bottom, back and a dark inside, so open doors show depth. */
function Carcass({ l, w, h, y0, wood }: { l: number; w: number; h: number; y0: number; wood: string }) {
  return (
    <group>
      <Box size={[T, h, w]} position={[-l / 2 + T / 2, y0 + h / 2, 0]}><Wood colour={wood} /></Box>
      <Box size={[T, h, w]} position={[l / 2 - T / 2, y0 + h / 2, 0]}><Wood colour={wood} /></Box>
      <Box size={[l, T, w]} position={[0, y0 + h - T / 2, 0]} radius={0.004}><Wood colour={wood} rough={0.4} /></Box>
      <Box size={[l, T, w]} position={[0, y0 + T / 2, 0]}><Wood colour={wood} /></Box>
      <Box size={[l - 2 * T, h - 2 * T, 0.008]} position={[0, y0 + h / 2, -w / 2 + 0.004]}><meshStandardMaterial color="#7a5a3e" roughness={0.9} /></Box>
    </group>
  );
}

type P = { l: number; w: number; h: number; wood: string; open: boolean };

export function Wardrobe({ l, w, h, wood, open }: P) {
  const leg = 0.06;
  const bodyH = h - leg;
  const doors = Math.max(2, Math.round(l / 0.45));
  const dw = l / doors;
  return (
    <group>
      <Legs l={l - 0.04} w={w - 0.04} h={leg} colour={wood} r={0.02} />
      <Carcass l={l} w={w} h={bodyH} y0={leg} wood={wood} />
      {/* rail and shelves inside */}
      <mesh position={[0, leg + bodyH * 0.82, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.012, 0.012, l - 0.06, 12]} />
        <meshStandardMaterial color={METAL} metalness={0.8} roughness={0.25} />
      </mesh>
      {[0.25, 0.45].map((f) => (
        <Box key={f} size={[l - 2 * T, T, w - 0.04]} position={[0, leg + bodyH * f, -0.01]}><Wood colour={wood} /></Box>
      ))}
      {/* folded clothes */}
      {[-0.3, 0, 0.3].map((x, i) => (
        <Box key={x} size={[0.28, 0.08, w * 0.6]} position={[x * l, leg + bodyH * 0.45 + 0.05, -0.04]} radius={0.02}>
          <meshStandardMaterial color={["#e8e0d0", "#b9a58a", "#7c8a73"][i]} roughness={1} />
        </Box>
      ))}
      {Array.from({ length: doors }, (_, i) => (
        <Door key={i} open={open} w={dw} h={bodyH - 0.01} x={-l / 2 + dw * (i + 0.5)} y={leg + bodyH / 2} z={w / 2} side={i % 2 === 0 ? "left" : "right"} wood={wood} delay={i * 0.12} />
      ))}
    </group>
  );
}

export function Chest({ l, w, h, wood, open, drawers, shelfBelow = false, legs = 0.1 }: P & { drawers: number; shelfBelow?: boolean; legs?: number }) {
  const bodyH = h - legs;
  const drawerZone = shelfBelow ? bodyH * 0.4 : bodyH;
  const dh = (drawerZone - 2 * T) / drawers;
  return (
    <group>
      <Legs l={l - 0.03} w={w - 0.03} h={legs} colour={wood} r={0.018} />
      <Carcass l={l} w={w} h={bodyH} y0={legs} wood={wood} />
      {shelfBelow && <Box size={[l - 2 * T, T, w - 0.02]} position={[0, legs + bodyH * 0.45, 0]}><Wood colour={wood} /></Box>}
      {shelfBelow && <Box size={[0.22, 0.05, 0.16]} position={[0, legs + T + 0.025, 0]}><meshStandardMaterial color="#d9ccb4" roughness={1} /></Box>}
      {Array.from({ length: drawers }, (_, i) => (
        <Drawer
          key={i}
          open={open}
          w={l - 2 * T}
          h={dh}
          d={w - 0.03}
          x={0}
          y={legs + bodyH - T - dh * (i + 0.5)}
          z={w / 2 - T}
          wood={wood}
          delay={i * 0.14}
        />
      ))}
    </group>
  );
}

export function Dresser({ l, w, h, wood, open }: P) {
  const chestH = Math.min(h * 0.55, 0.85);
  return (
    <group>
      <Chest l={l} w={w} h={chestH} wood={wood} open={open} drawers={3} legs={0.08} />
      {/* tilting mirror */}
      <Box size={[0.03, h - chestH - 0.02, 0.03]} position={[-l * 0.3, chestH + (h - chestH) / 2, -w / 2 + 0.1]}><Wood colour={wood} /></Box>
      <Box size={[0.03, h - chestH - 0.02, 0.03]} position={[l * 0.3, chestH + (h - chestH) / 2, -w / 2 + 0.1]}><Wood colour={wood} /></Box>
      <Box size={[l * 0.56, (h - chestH) * 0.82, 0.025]} position={[0, chestH + (h - chestH) * 0.52, -w / 2 + 0.1]} radius={0.01}><Wood colour={wood} /></Box>
      <mesh position={[0, chestH + (h - chestH) * 0.52, -w / 2 + 0.114]}>
        <planeGeometry args={[l * 0.5, (h - chestH) * 0.74]} />
        <meshStandardMaterial color="#d7e3e8" metalness={0.15} roughness={0.12} />
      </mesh>
    </group>
  );
}

export function BookcaseWithDoors({ l, w, h, wood, open }: P) {
  const leg = 0.04;
  const bodyH = h - leg;
  const doorH = bodyH * 0.38;
  return (
    <group>
      <Box size={[l, leg, w]} position={[0, leg / 2, 0]}><Wood colour={wood} /></Box>
      <Carcass l={l} w={w} h={bodyH} y0={leg} wood={wood} />
      {[0.38, 0.58, 0.78].map((f) => (
        <Box key={f} size={[l - 2 * T, T, w - 0.02]} position={[0, leg + bodyH * f, 0]}><Wood colour={wood} /></Box>
      ))}
      {[0.38, 0.58, 0.78].map((f, s) =>
        Array.from({ length: 8 }, (_, b) => (
          <Box key={`${s}-${b}`} size={[0.03, 0.13 + ((b * 7 + s * 3) % 5) * 0.012, w * 0.7]} position={[-l / 2 + 0.06 + b * 0.034, leg + bodyH * f + T / 2 + 0.07, 0]}>
            <meshStandardMaterial color={["#7b4b33", "#d9ccb4", "#5d6b55", "#a3683f", "#3f4a5a"][(b + s) % 5]} roughness={0.85} />
          </Box>
        )),
      )}
      <Door open={open} w={l / 2} h={doorH} x={-l / 4} y={leg + doorH / 2 + T / 2} z={w / 2} side="left" wood={wood} />
      <Door open={open} w={l / 2} h={doorH} x={l / 4} y={leg + doorH / 2 + T / 2} z={w / 2} side="right" wood={wood} delay={0.1} />
    </group>
  );
}

export function Sideboard({ l, w, h, wood, open }: P) {
  const leg = 0.08;
  const baseH = Math.min(0.85, h * 0.5) - leg;
  const hutchD = w * 0.62;
  const hutchH = h - leg - baseH - 0.03;
  const drawerH = 0.14;
  return (
    <group>
      <Legs l={l - 0.04} w={w - 0.04} h={leg} colour={wood} r={0.02} />
      <Carcass l={l} w={w} h={baseH} y0={leg} wood={wood} />
      {/* two drawers above two doors */}
      {[-1, 1].map((s, i) => (
        <Drawer key={s} open={open} w={l / 2 - T} h={drawerH} d={w - 0.03} x={(s * l) / 4} y={leg + baseH - T - drawerH / 2} z={w / 2 - T} wood={wood} delay={0.1 + i * 0.1} />
      ))}
      <Door open={open} w={l / 2} h={baseH - drawerH - 2 * T} x={-l / 4} y={leg + T + (baseH - drawerH - 2 * T) / 2} z={w / 2} side="left" wood={wood} />
      <Door open={open} w={l / 2} h={baseH - drawerH - 2 * T} x={l / 4} y={leg + T + (baseH - drawerH - 2 * T) / 2} z={w / 2} side="right" wood={wood} delay={0.08} />
      {/* glass-door hutch on top, set back */}
      <group position={[0, 0, -w / 2 + hutchD / 2]}>
        <Carcass l={l - 0.04} w={hutchD} h={hutchH} y0={leg + baseH + 0.03} wood={wood} />
        <Box size={[l - 0.08, T, hutchD - 0.02]} position={[0, leg + baseH + 0.03 + hutchH / 2, 0]}><Wood colour={wood} /></Box>
        {[-0.3, -0.1, 0.1, 0.3].map((x) => (
          <mesh key={x} position={[x * l, leg + baseH + 0.03 + hutchH / 2 + 0.07, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.09, 0.012, 24]} />
            <meshStandardMaterial color="#f3efe6" roughness={0.3} />
          </mesh>
        ))}
        {Array.from({ length: 3 }, (_, i) => (
          <Door key={i} open={open} w={(l - 0.04) / 3} h={hutchH - 0.01} x={-(l - 0.04) / 2 + ((l - 0.04) / 3) * (i + 0.5)} y={leg + baseH + 0.03 + hutchH / 2} z={hutchD / 2} side={i === 2 ? "right" : "left"} wood={wood} delay={0.25 + i * 0.1} glass />
        ))}
      </group>
    </group>
  );
}
