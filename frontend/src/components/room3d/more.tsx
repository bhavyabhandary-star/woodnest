"use client";

// Beds, dining, desks and chairs for the 3D product view. Sizes in metres from each product;
// length runs along x, depth along z, and the front faces +z.
import type { Group } from "three";
import { Box, Fabric, Legs, Wood } from "./models";
import { Drawer, useEase } from "./storage";
import { LINEN, LINEN_DARK, METAL } from "./materials";

type P = { l: number; w: number; h: number; wood: string; open: boolean };

/** Bed: headboard at the left end (-x), mattress and pillows; Nidra's platform lifts on gas struts. */
export function Bed({ l, w, h, wood, open, storage = false, slatted = false }: P & { storage?: boolean; slatted?: boolean }) {
  const frameH = storage ? 0.36 : 0.3;
  const legH = storage ? 0.04 : 0.14;
  const head = 0.06;
  const mattressH = 0.2;
  const lift = useEase(open, 0, (g: Group, t: number) => {
    g.rotation.z = t * 0.6;
  });
  const bodyL = l - head;
  const x0 = -l / 2 + head; // inside face of the headboard
  return (
    <group>
      {/* headboard */}
      {slatted ? (
        <>
          <Box size={[head, h, 0.06]} position={[-l / 2 + head / 2, h / 2, -w / 2 + 0.03]}><Wood colour={wood} /></Box>
          <Box size={[head, h, 0.06]} position={[-l / 2 + head / 2, h / 2, w / 2 - 0.03]}><Wood colour={wood} /></Box>
          <Box size={[head, 0.06, w]} position={[-l / 2 + head / 2, h - 0.03, 0]} radius={0.01}><Wood colour={wood} /></Box>
          {Array.from({ length: 11 }, (_, i) => (
            <Box key={i} size={[0.03, h - frameH - 0.08, 0.08]} position={[-l / 2 + head / 2, frameH + (h - frameH - 0.08) / 2, -w / 2 + 0.1 + ((w - 0.2) / 10) * i]}><Wood colour={wood} /></Box>
          ))}
          <Box size={[head, frameH, w]} position={[-l / 2 + head / 2, frameH / 2, 0]}><Wood colour={wood} /></Box>
        </>
      ) : (
        <Box size={[head, h, w]} position={[-l / 2 + head / 2, h / 2, 0]} radius={0.015}><Wood colour={wood} /></Box>
      )}
      {/* frame box */}
      {!storage && <Legs l={bodyL} w={w} h={legH} colour={wood} r={0.03} inset={0.05} />}
      <group position={[head / 2, 0, 0]}>
        <Box size={[bodyL, frameH - legH, w]} position={[0, legH + (frameH - legH) / 2, 0]} radius={0.01}><Wood colour={wood} /></Box>
        {storage && (
          <>
            {/* storage well seen when the bed is lifted */}
            <Box size={[bodyL - 0.06, 0.01, w - 0.06]} position={[0, legH + 0.03, 0]}><Wood colour={wood} rough={0.8} /></Box>
            <Box size={[0.5, 0.18, 0.4]} position={[0.2, legH + 0.13, -w * 0.2]} radius={0.04}><Fabric colour="#c9b79c" /></Box>
            <Box size={[0.45, 0.14, 0.38]} position={[-0.35, legH + 0.11, w * 0.18]} radius={0.04}><Fabric colour="#8f9b86" /></Box>
          </>
        )}
      </group>
      {/* mattress, bedding and pillows: lifts as one piece for storage beds, hinged at the headboard */}
      <group ref={lift} position={[x0, frameH, 0]}>
        <group position={[bodyL / 2, 0, 0]}>
          {storage && <Box size={[bodyL - 0.02, 0.03, w - 0.02]} position={[0, 0.015, 0]}><Wood colour={wood} /></Box>}
          <Box size={[bodyL - 0.06, mattressH, w - 0.06]} position={[0, mattressH / 2 + (storage ? 0.03 : 0), 0]} radius={0.05}><Fabric colour="#f3efe7" /></Box>
          <Box size={[bodyL * 0.62, 0.03, w - 0.02]} position={[bodyL * 0.17, mattressH + (storage ? 0.045 : 0.015), 0]} radius={0.012}><Fabric colour={LINEN_DARK} /></Box>
          {(w > 1.2 ? [-w / 4, w / 4] : [0]).map((z) => (
            <Box key={z} size={[0.36, 0.12, w > 1.2 ? w / 2 - 0.12 : w - 0.2]} position={[-bodyL / 2 + 0.25, mattressH + 0.07 + (storage ? 0.03 : 0), z]} radius={0.05}><Fabric colour={LINEN} /></Box>
          ))}
        </group>
      </group>
      {storage && (
        // gas struts
        <>
          {[-w / 2 + 0.1, w / 2 - 0.1].map((z) => (
            <mesh key={z} position={[x0 + 0.35, frameH + 0.05, z]} rotation={[0, 0, 0.9]}>
              <cylinderGeometry args={[0.01, 0.01, open ? 0.4 : 0.05, 8]} />
              <meshStandardMaterial color={METAL} metalness={0.8} roughness={0.3} />
            </mesh>
          ))}
        </>
      )}
    </group>
  );
}

function TaperedLeg({ x, z, h, wood, splay = 0 }: { x: number; z: number; h: number; wood: string; splay?: number }) {
  return (
    <mesh position={[x, h / 2, z]} rotation={[splay * Math.sign(z), 0, -splay * Math.sign(x)]} castShadow>
      <cylinderGeometry args={[0.022, 0.014, h, 12]} />
      <Wood colour={wood} />
    </mesh>
  );
}

export function DiningTable({ l, w, h, wood, round = false }: P & { round?: boolean }) {
  const top = 0.035;
  if (round) {
    return (
      <group>
        <mesh position={[0, h - top / 2, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[l / 2, l / 2, top, 64]} />
          <Wood colour={wood} rough={0.4} />
        </mesh>
        <mesh position={[0, (h - top) / 2 + 0.05, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.11, h - top - 0.1, 24]} />
          <Wood colour={wood} />
        </mesh>
        <mesh position={[0, 0.025, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.3, 0.34, 0.05, 32]} />
          <Wood colour={wood} />
        </mesh>
      </group>
    );
  }
  const apron = 0.08;
  return (
    <group>
      <Box size={[l, top, w]} position={[0, h - top / 2, 0]} radius={0.008}><Wood colour={wood} rough={0.4} /></Box>
      <Box size={[l - 0.16, apron, w - 0.16]} position={[0, h - top - apron / 2, 0]}><Wood colour={wood} /></Box>
      {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <TaperedLeg key={`${sx}${sz}`} x={sx * (l / 2 - 0.09)} z={sz * (w / 2 - 0.09)} h={h - top} wood={wood} splay={0.04} />))}
    </group>
  );
}

export function DiningChair({ l, w, h, wood, padded = true, at = [0, 0, 0], turn = 0 }: Omit<P, "open"> & { padded?: boolean; at?: [number, number, number]; turn?: number }) {
  const seatH = 0.46;
  return (
    <group position={at} rotation={[0, turn, 0]}>
      {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <TaperedLeg key={`${sx}${sz}`} x={sx * (l / 2 - 0.04)} z={sz * (w / 2 - 0.05)} h={seatH - 0.03} wood={wood} />))}
      <Box size={[l, 0.03, w]} position={[0, seatH - 0.015, 0]} radius={0.01}><Wood colour={wood} /></Box>
      {padded && <Box size={[l - 0.04, 0.05, w - 0.06]} position={[0, seatH + 0.02, 0.01]} radius={0.02}><Fabric /></Box>}
      {/* curved back: two posts and a rail */}
      {[-1, 1].map((sx) => (
        <Box key={sx} size={[0.03, h - seatH, 0.03]} position={[sx * (l / 2 - 0.04), seatH + (h - seatH) / 2, -w / 2 + 0.03]}><Wood colour={wood} /></Box>
      ))}
      <Box size={[l - 0.02, 0.12, 0.03]} position={[0, h - 0.08, -w / 2 + 0.03]} radius={0.012}><Wood colour={wood} /></Box>
      <Box size={[l - 0.1, 0.05, 0.02]} position={[0, seatH + 0.15, -w / 2 + 0.03]}><Wood colour={wood} /></Box>
    </group>
  );
}

export function ChairPair({ l, w, h, wood }: Omit<P, "open">) {
  return (
    <group>
      <DiningChair l={l} w={w} h={h} wood={wood} at={[-l * 0.7, 0, 0]} turn={0.25} />
      <DiningChair l={l} w={w} h={h} wood={wood} at={[l * 0.7, 0, 0]} turn={-0.25} />
    </group>
  );
}

export function DiningSet({ l, w, h, wood }: Omit<P, "open">) {
  const cl = 0.44;
  const cw = 0.46;
  return (
    <group>
      <DiningTable l={l} w={w} h={h} wood={wood} open={false} />
      {[-l / 4, l / 4].flatMap((x) => [
        <DiningChair key={`f${x}`} l={cl} w={cw} h={0.86} wood={wood} at={[x, 0, w / 2 + 0.05]} turn={Math.PI} />,
        <DiningChair key={`b${x}`} l={cl} w={cw} h={0.86} wood={wood} at={[x, 0, -w / 2 - 0.05]} />,
      ])}
    </group>
  );
}

export function Bench({ l, w, h, wood }: Omit<P, "open">) {
  const top = 0.04;
  return (
    <group>
      <Box size={[l, top, w]} position={[0, h - top / 2, 0]} radius={0.01}><Wood colour={wood} rough={0.4} /></Box>
      {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <TaperedLeg key={`${sx}${sz}`} x={sx * (l / 2 - 0.08)} z={sz * (w / 2 - 0.06)} h={h - top} wood={wood} splay={0.05} />))}
      <Box size={[l - 0.2, 0.03, 0.03]} position={[0, 0.14, 0]}><Wood colour={wood} /></Box>
    </group>
  );
}

export function Desk({ l, w, h, wood, open, drawers = 2 }: P & { drawers?: number }) {
  const top = 0.03;
  const dH = 0.1;
  return (
    <group>
      <Box size={[l, top, w]} position={[0, h - top / 2, 0]} radius={0.006}><Wood colour={wood} rough={0.4} /></Box>
      {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <Box key={`${sx}${sz}`} size={[0.045, h - top, 0.045]} position={[sx * (l / 2 - 0.04), (h - top) / 2, sz * (w / 2 - 0.04)]}><Wood colour={wood} /></Box>))}
      {/* drawer box under the top */}
      <Box size={[l - 0.1, dH + 0.02, w - 0.1]} position={[0, h - top - (dH + 0.02) / 2, -0.02]}><Wood colour={wood} /></Box>
      {Array.from({ length: drawers }, (_, i) => (
        <Drawer key={i} open={open} w={(l - 0.14) / drawers} h={dH} d={w - 0.14} x={-(l - 0.14) / 2 + ((l - 0.14) / drawers) * (i + 0.5)} y={h - top - dH / 2 - 0.01} z={w / 2 - 0.07} wood={wood} delay={i * 0.15} />
      ))}
      {/* laptop and lamp */}
      <Box size={[0.33, 0.015, 0.23]} position={[-l * 0.15, h + 0.008, 0.02]} radius={0.005}><meshStandardMaterial color="#9aa0a6" metalness={0.6} roughness={0.35} /></Box>
      <Box size={[0.33, 0.22, 0.012]} position={[-l * 0.15, h + 0.12, -0.09]} radius={0.005}><meshStandardMaterial color="#2a2d31" metalness={0.4} roughness={0.3} /></Box>
      <mesh position={[l * 0.33, h + 0.2, -w * 0.25]} castShadow>
        <coneGeometry args={[0.08, 0.1, 24, 1, true]} />
        <meshStandardMaterial color="#e9e2d4" side={2} />
      </mesh>
      <mesh position={[l * 0.33, h + 0.08, -w * 0.25]}>
        <cylinderGeometry args={[0.008, 0.008, 0.16, 8]} />
        <meshStandardMaterial color={METAL} metalness={0.7} roughness={0.3} />
      </mesh>
    </group>
  );
}

export function CornerDesk({ l, w, h, wood }: Omit<P, "open">) {
  const top = 0.03;
  const d = 0.6;
  const legs: [number, number][] = [
    [-l / 2 + 0.04, -w / 2 + 0.04],
    [l / 2 - 0.04, -w / 2 + 0.04],
    [l / 2 - 0.04, w / 2 - 0.04],
    [l / 2 - d + 0.04, w / 2 - 0.04],
    [-l / 2 + 0.04, -w / 2 + d - 0.04],
  ];
  return (
    <group>
      <Box size={[l, top, d]} position={[0, h - top / 2, -w / 2 + d / 2]} radius={0.006}><Wood colour={wood} rough={0.4} /></Box>
      <Box size={[d, top, w - d]} position={[l / 2 - d / 2, h - top / 2, d / 2]} radius={0.006}><Wood colour={wood} rough={0.4} /></Box>
      {legs.map(([x, z]) => (
        <Box key={`${x}${z}`} size={[0.045, h - top, 0.045]} position={[x, (h - top) / 2, z]}><Wood colour={wood} /></Box>
      ))}
      {/* two screens */}
      {[[-0.15, -w / 2 + 0.15, 0], [l / 2 - 0.15, 0.15, -Math.PI / 2]].map(([x, z, r]) => (
        <group key={x} position={[x, h, z]} rotation={[0, r, 0]}>
          <Box size={[0.55, 0.32, 0.02]} position={[0, 0.3, 0]} radius={0.005}><meshStandardMaterial color="#25282c" roughness={0.3} /></Box>
          <Box size={[0.04, 0.14, 0.04]} position={[0, 0.07, -0.01]}><meshStandardMaterial color={METAL} metalness={0.7} roughness={0.3} /></Box>
        </group>
      ))}
    </group>
  );
}

export function OfficeChair({ l, h }: Omit<P, "open">) {
  const seatH = 0.48;
  const mesh = "#2b2b2b";
  return (
    <group>
      {Array.from({ length: 5 }, (_, i) => {
        const a = (i / 5) * Math.PI * 2;
        return (
          <group key={i} rotation={[0, a, 0]}>
            <Box size={[l / 2 - 0.03, 0.03, 0.04]} position={[(l / 2 - 0.03) / 2, 0.07, 0]} radius={0.01}><meshStandardMaterial color={mesh} roughness={0.5} /></Box>
            <mesh position={[l / 2 - 0.04, 0.03, 0]}>
              <sphereGeometry args={[0.03, 12, 12]} />
              <meshStandardMaterial color="#111" />
            </mesh>
          </group>
        );
      })}
      <mesh position={[0, 0.27, 0]}>
        <cylinderGeometry args={[0.025, 0.03, 0.38, 12]} />
        <meshStandardMaterial color={METAL} metalness={0.8} roughness={0.25} />
      </mesh>
      <Box size={[0.5, 0.08, 0.48]} position={[0, seatH, 0.02]} radius={0.035}><Fabric colour="#3a3a3a" /></Box>
      <Box size={[0.46, h - seatH - 0.12, 0.04]} position={[0, seatH + (h - seatH) / 2 + 0.02, -0.22]} radius={0.02}>
        <meshStandardMaterial color={mesh} transparent opacity={0.85} roughness={0.8} />
      </Box>
      <Box size={[0.48, 0.06, 0.05]} position={[0, h - 0.06, -0.22]} radius={0.02}><Wood colour="#c49a6c" /></Box>
      {[-1, 1].map((s) => (
        <Box key={s} size={[0.05, 0.03, 0.26]} position={[s * 0.27, seatH + 0.2, 0]} radius={0.012}><meshStandardMaterial color="#222" roughness={0.6} /></Box>
      ))}
    </group>
  );
}

export function WallShelves({ l, w, h, wood }: Omit<P, "open">) {
  // three floating shelves of decreasing length, hung on a wall panel
  const lift = 0.015;
  const gap = (h - 0.03) / 2;
  return (
    <group>
      <Box size={[l + 0.5, h + 0.35, 0.02]} position={[0, (h + 0.35) / 2, -w / 2 - 0.01]}><meshStandardMaterial color="#efe8dc" roughness={1} /></Box>
      {[0, 1, 2].map((i) => {
        const len = l * (1 - i * 0.18);
        const y = lift + i * gap;
        return (
          <group key={i}>
            <Box size={[len, 0.03, w]} position={[(i - 1) * 0.08, y, 0]} radius={0.006}><Wood colour={wood} /></Box>
            <Box size={[0.1 + i * 0.03, Math.min(0.12, gap - 0.03), 0.1]} position={[(i - 1) * 0.08 - len / 4, y + 0.015 + Math.min(0.12, gap - 0.03) / 2, 0]} radius={0.01}>
              <meshStandardMaterial color={["#7b4b33", "#5d6b55", "#d9ccb4"][i]} roughness={0.85} />
            </Box>
          </group>
        );
      })}
    </group>
  );
}
