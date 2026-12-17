"use client";
import { mixHex } from "./finishes";

// Furniture built from simple shapes at each product's real size (1 unit = 1 metre).
// Each model sits on the floor (y = 0) and is centred on x and z.
import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { createContext, useContext, useMemo, useRef, type ReactNode } from "react";
import { ExtrudeGeometry, Shape, type Group } from "three";
import { LINEN, LINEN_DARK, METAL, type ModelKind } from "./materials";
import { linenWeave, woodGrain } from "./textures";

type Dims = { l: number; w: number; h: number; wood: string; open?: boolean; chess?: boolean };

/** A drop-down door hinged at its bottom edge that eases open and shut. */
function FlapDoor({ open, width, height, wood, delay }: { open: boolean; width: number; height: number; wood: string; delay: number }) {
  const ref = useRef<Group>(null);
  const started = useRef(0);
  useFrame((state, dt) => {
    const g = ref.current;
    if (!g) return;
    if (open && started.current === 0) started.current = state.clock.elapsedTime;
    if (!open) started.current = 0;
    const ready = !open || state.clock.elapsedTime - started.current > delay;
    const target = open && ready ? 1.4 : 0;
    g.rotation.x += (target - g.rotation.x) * Math.min(1, dt * 5);
  });
  return (
    <group ref={ref} position={[0, -height / 2, 0]}>
      <group position={[0, height / 2, 0]}>
        <Box size={[width, height, 0.012]} position={[0, 0, 0]}><Wood colour={wood} rough={0.45} /></Box>
        {Array.from({ length: 6 }, (_, g) => (
          <mesh key={g} position={[-width / 2 + (width / 7) * (g + 1), 0, 0.008]}>
            <boxGeometry args={[0.006, height - 0.04, 0.004]} />
            <meshStandardMaterial color="#000000" transparent opacity={0.18} />
          </mesh>
        ))}
        <mesh position={[0, height / 2 - 0.035, 0.016]}>
          <boxGeometry args={[0.08, 0.012, 0.012]} />
          <meshStandardMaterial color={METAL} metalness={0.6} roughness={0.35} />
        </mesh>
      </group>
    </group>
  );
}

export function Wood({ colour, rough = 0.55 }: { colour: string; rough?: number }) {
  const tex = woodGrain();
  // satin lacquer: a thin clear coat over the grain, like a finished wood surface
  return <meshPhysicalMaterial color={colour} map={tex?.map ?? null} bumpMap={tex?.bump ?? null} bumpScale={0.6} roughness={rough} metalness={0.02} clearcoat={0.3} clearcoatRoughness={0.45} />;
}
/** The upholstery colours in use: main (cushions) and dark (base and back). Set by the product viewer. */
export const FabricColours = createContext<{ main: string; dark: string }>({ main: LINEN, dark: LINEN_DARK });

export function Fabric({ colour }: { colour?: string }) {
  const chosen = useContext(FabricColours);
  const c = colour === undefined || colour === LINEN ? chosen.main : colour === LINEN_DARK ? chosen.dark : colour;
  // sheen gives upholstery the soft rim light real fabric (and velvet) has
  return <meshPhysicalMaterial color={c} map={linenWeave()} roughness={0.95} metalness={0} sheen={0.5} sheenRoughness={0.7} sheenColor={mixHex(c, "#ffffff", 0.15)} />;
}

export function Box({ size, position, children, radius = 0 }: { size: [number, number, number]; position: [number, number, number]; children: ReactNode; radius?: number }) {
  if (radius > 0) {
    return (
      <RoundedBox args={size} radius={Math.min(radius, ...size.map((s) => s / 2 - 0.001))} smoothness={3} position={position} castShadow receiveShadow>
        {children}
      </RoundedBox>
    );
  }
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      {children}
    </mesh>
  );
}

export function Legs({ l, w, h, colour, inset = 0.06, r = 0.022 }: { l: number; w: number; h: number; colour: string; inset?: number; r?: number }) {
  const xs = [-l / 2 + inset, l / 2 - inset];
  const zs = [-w / 2 + inset, w / 2 - inset];
  return (
    <>
      {xs.flatMap((x) =>
        zs.map((z) => (
          <mesh key={`${x}-${z}`} position={[x, h / 2, z]} castShadow>
            <cylinderGeometry args={[r, r * 0.7, h, 12]} />
            <Wood colour={colour} />
          </mesh>
        )),
      )}
    </>
  );
}

// A straight sofa run: wooden arms, a fabric base, seat and back cushions.
function SofaRun({ l, d, h, wood, armLeft = true, armRight = true, seats }: { l: number; d: number; h: number; wood: string; armLeft?: boolean; armRight?: boolean; seats: number }) {
  const leg = 0.1;
  const arm = 0.09;
  const baseTop = leg + 0.24;
  const innerL = l - (armLeft ? arm : 0) - (armRight ? arm : 0);
  const innerX = ((armLeft ? arm : 0) - (armRight ? arm : 0)) / 2;
  const backD = 0.2;
  const seatD = d - backD - 0.04;
  const seatW = innerL / seats;
  const armH = Math.min(h * 0.72, 0.66);
  return (
    <group>
      <Legs l={l - 0.04} w={d - 0.04} h={leg} colour={wood} />
      {/* wooden plinth rail */}
      <Box size={[l, 0.05, d]} position={[0, leg + 0.025, 0]}><Wood colour={wood} /></Box>
      {/* fabric base */}
      <Box size={[innerL, 0.19, d - 0.02]} position={[innerX, leg + 0.05 + 0.095, 0]} radius={0.03}><Fabric colour={LINEN_DARK} /></Box>
      {/* seat cushions */}
      {Array.from({ length: seats }, (_, i) => (
        <Box key={`s${i}`} size={[seatW - 0.012, 0.13, seatD]} position={[innerX - innerL / 2 + seatW * (i + 0.5), baseTop + 0.065, d / 2 - seatD / 2 - 0.01]} radius={0.045}>
          <Fabric />
        </Box>
      ))}
      {/* back frame and cushions */}
      <Box size={[innerL, h - baseTop, 0.1]} position={[innerX, baseTop + (h - baseTop) / 2, -d / 2 + 0.05]} radius={0.03}><Fabric colour={LINEN_DARK} /></Box>
      {Array.from({ length: seats }, (_, i) => (
        <Box key={`b${i}`} size={[seatW - 0.016, h - baseTop - 0.08, 0.14]} position={[innerX - innerL / 2 + seatW * (i + 0.5), baseTop + 0.13 + (h - baseTop - 0.08) / 2, -d / 2 + 0.16]} radius={0.05}>
          <Fabric />
        </Box>
      ))}
      {/* wooden arms */}
      {armLeft && (
        <>
          <Box size={[arm, armH - leg, d]} position={[-l / 2 + arm / 2, leg + (armH - leg) / 2, 0]} radius={0.02}><Wood colour={wood} /></Box>
          <Box size={[arm + 0.02, 0.04, d + 0.02]} position={[-l / 2 + arm / 2, armH, 0]} radius={0.015}><Wood colour={wood} rough={0.4} /></Box>
        </>
      )}
      {armRight && (
        <>
          <Box size={[arm, armH - leg, d]} position={[l / 2 - arm / 2, leg + (armH - leg) / 2, 0]} radius={0.02}><Wood colour={wood} /></Box>
          <Box size={[arm + 0.02, 0.04, d + 0.02]} position={[l / 2 - arm / 2, armH, 0]} radius={0.015}><Wood colour={wood} rough={0.4} /></Box>
        </>
      )}
    </group>
  );
}

function Sofa({ l, w, h, wood }: Dims) {
  // Deep footprint means an L-shape: a main run along the back plus a chaise on the right.
  if (w > 1.3) {
    const runD = 0.92;
    const chaiseL = 0.9;
    return (
      <group>
        <group position={[-chaiseL / 2, 0, -w / 2 + runD / 2]}>
          <SofaRun l={l - chaiseL} d={runD} h={h} wood={wood} armRight={false} seats={Math.max(2, Math.round((l - chaiseL) / 0.62))} />
        </group>
        <group position={[l / 2 - chaiseL / 2, 0, 0]}>
          <Legs l={chaiseL - 0.04} w={w - 0.04} h={0.1} colour={wood} />
          <Box size={[chaiseL, 0.05, w]} position={[0, 0.125, 0]}><Wood colour={wood} /></Box>
          <Box size={[chaiseL - 0.09, 0.19, w - 0.02]} position={[-0.045, 0.245, 0]} radius={0.03}><Fabric colour={LINEN_DARK} /></Box>
          <Box size={[chaiseL - 0.1, 0.13, w - runD + 0.62]} position={[-0.045, 0.405, (runD - 0.62) / 2]} radius={0.045}><Fabric /></Box>
          <Box size={[chaiseL - 0.09, h - 0.34, 0.1]} position={[-0.045, 0.34 + (h - 0.34) / 2, -w / 2 + 0.05]} radius={0.03}><Fabric colour={LINEN_DARK} /></Box>
          <Box size={[chaiseL - 0.11, h - 0.42, 0.14]} position={[-0.045, 0.47 + (h - 0.42) / 2, -w / 2 + 0.16]} radius={0.05}><Fabric /></Box>
          <Box size={[0.09, Math.min(h * 0.72, 0.66) - 0.1, w]} position={[chaiseL / 2 - 0.045, 0.1 + (Math.min(h * 0.72, 0.66) - 0.1) / 2, 0]} radius={0.02}><Wood colour={wood} /></Box>
        </group>
      </group>
    );
  }
  return <SofaRun l={l} d={w} h={h} wood={wood} seats={Math.max(1, Math.round(l / 0.66))} />;
}

function Armchair({ l, w, h, wood }: Dims) {
  return <SofaRun l={l} d={w} h={h} wood={wood} seats={1} />;
}

/** A table top with well-rounded corners (Kaveri), extruded from a rounded rectangle. */
function RoundedSlab({ l, w, t, r, y, wood }: { l: number; w: number; t: number; r: number; y: number; wood: string }) {
  const geo = useMemo(() => {
    const s = new Shape();
    const x0 = -l / 2, z0 = -w / 2;
    s.moveTo(x0 + r, z0);
    s.lineTo(x0 + l - r, z0);
    s.quadraticCurveTo(x0 + l, z0, x0 + l, z0 + r);
    s.lineTo(x0 + l, z0 + w - r);
    s.quadraticCurveTo(x0 + l, z0 + w, x0 + l - r, z0 + w);
    s.lineTo(x0 + r, z0 + w);
    s.quadraticCurveTo(x0, z0 + w, x0, z0 + w - r);
    s.lineTo(x0, z0 + r);
    s.quadraticCurveTo(x0, z0, x0 + r, z0);
    const g = new ExtrudeGeometry(s, { depth: t, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 3, curveSegments: 16 });
    g.rotateX(Math.PI / 2);
    g.translate(0, t, 0);
    return g;
  }, [l, w, t, r]);
  return (
    <mesh geometry={geo} position={[0, y, 0]} castShadow receiveShadow>
      <Wood colour={wood} rough={0.35} />
    </mesh>
  );
}

function Chessboard({ size, y }: { size: number; y: number }) {
  const sq = size / 8;
  return (
    <group position={[0, y, 0]}>
      {Array.from({ length: 64 }, (_, i) => {
        const x = i % 8, z = Math.floor(i / 8);
        return (
          <mesh key={i} position={[(x - 3.5) * sq, 0, (z - 3.5) * sq]} receiveShadow>
            <boxGeometry args={[sq, 0.004, sq]} />
            <meshStandardMaterial color={(x + z) % 2 ? "#2e1d14" : "#e8d3ae"} roughness={0.4} />
          </mesh>
        );
      })}
    </group>
  );
}

function CoffeeTable({ l, w, h, wood, chess }: Dims) {
  const top = 0.045;
  if (chess) {
    return (
      <group>
        <Box size={[l, top, w]} position={[0, h - top / 2, 0]} radius={0.012}><Wood colour={wood} rough={0.35} /></Box>
        <Chessboard size={Math.min(l, w) - 0.12} y={h + 0.002} />
        <Legs l={l - 0.04} w={w - 0.04} h={h - top} colour={wood} inset={0.07} r={0.026} />
        <Box size={[l - 0.16, 0.025, w - 0.14]} position={[0, 0.12, 0]}><Wood colour={wood} /></Box>
      </group>
    );
  }
  return (
    <group>
      <RoundedSlab l={l} w={w} t={top} r={Math.min(0.14, w / 3)} y={h - top} wood={wood} />
      <Legs l={l - 0.04} w={w - 0.04} h={h - top} colour={wood} inset={0.1} r={0.026} />
      {/* lower shelf */}
      <Box size={[l - 0.16, 0.025, w - 0.14]} position={[0, 0.12, 0]}><Wood colour={wood} /></Box>
      {/* decor: two books and a bowl */}
      <Box size={[0.24, 0.03, 0.17]} position={[l * 0.18, h + 0.015, 0.02]}><meshStandardMaterial color="#e9e2d3" roughness={0.9} /></Box>
      <Box size={[0.2, 0.025, 0.15]} position={[l * 0.18, h + 0.042, 0.02]}><meshStandardMaterial color="#6f7d63" roughness={0.9} /></Box>
      <mesh position={[-l * 0.2, h + 0.04, 0]} castShadow>
        <sphereGeometry args={[0.09, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#b9a58a" roughness={0.7} side={2} />
      </mesh>
    </group>
  );
}

function TvUnit({ l, w, h, wood, open = false }: Dims) {
  const leg = 0.1;
  const body = h - leg;
  const doors = Math.max(2, Math.round(l / 0.6));
  const doorW = (l - 0.04) / doors;
  return (
    <group>
      <Legs l={l - 0.06} w={w - 0.04} h={leg} colour={wood} r={0.018} />
      <Box size={[l, body, w]} position={[0, leg + body / 2, 0]} radius={0.01}><Wood colour={wood} /></Box>
      {Array.from({ length: doors }, (_, i) => (
        <group key={i} position={[-l / 2 + 0.02 + doorW * (i + 0.5), leg + body / 2, w / 2 + 0.006]}>
          {/* the shelf space behind each door, seen when it opens */}
          <mesh position={[0, 0, -0.004]}>
            <boxGeometry args={[doorW - 0.03, body - 0.07, 0.002]} />
            <meshStandardMaterial color="#7a5a3e" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0, -0.002]}>
            <boxGeometry args={[doorW - 0.03, 0.014, 0.004]} />
            <Wood colour={wood} />
          </mesh>
          <FlapDoor open={open} width={doorW - 0.012} height={body - 0.05} wood={wood} delay={i * 0.12} />
        </group>
      ))}
    </group>
  );
}

function Bookshelf({ l, w, h, wood }: Dims) {
  const t = 0.022;
  const shelves = 5;
  const gap = (h - t) / shelves;
  const bookColours = ["#7b4b33", "#d9ccb4", "#5d6b55", "#a3683f", "#3f4a5a", "#c9a27a"];
  return (
    <group>
      <Box size={[t, h, w]} position={[-l / 2 + t / 2, h / 2, 0]}><Wood colour={wood} /></Box>
      <Box size={[t, h, w]} position={[l / 2 - t / 2, h / 2, 0]}><Wood colour={wood} /></Box>
      <Box size={[l, h, 0.01]} position={[0, h / 2, -w / 2 + 0.005]}><Wood colour={wood} rough={0.7} /></Box>
      {Array.from({ length: shelves + 1 }, (_, i) => (
        <Box key={i} size={[l - 2 * t, t, w - 0.01]} position={[0, t / 2 + gap * i, 0.005]}><Wood colour={wood} /></Box>
      ))}
      {/* a few books on alternate shelves */}
      {[0, 1, 2, 3, 4].map((s) =>
        s % 2 === 0
          ? Array.from({ length: 7 }, (_, b) => {
              const bh = gap * (0.55 + ((b * 37) % 30) / 100);
              return (
                <Box key={`${s}-${b}`} size={[0.03, bh, w * 0.7]} position={[-l / 2 + 0.06 + b * 0.034, t + gap * s + bh / 2, 0]}>
                  <meshStandardMaterial color={bookColours[(b + s) % bookColours.length]} roughness={0.85} />
                </Box>
              );
            })
          : null,
      )}
    </group>
  );
}

export function FurnitureModel({ kind, lengthCm, widthCm, heightCm, wood, open = false, chess = false }: { kind: ModelKind; lengthCm: number; widthCm: number; heightCm: number; wood: string; open?: boolean; chess?: boolean }) {
  const d: Dims = { l: lengthCm / 100, w: widthCm / 100, h: heightCm / 100, wood, open, chess };
  switch (kind) {
    case "sofa":
      return <Sofa {...d} />;
    case "armchair":
      return <Armchair {...d} />;
    case "coffeeTable":
      return <CoffeeTable {...d} />;
    case "tvUnit":
      return <TvUnit {...d} />;
    case "bookshelf":
      return <Bookshelf {...d} />;
  }
}
