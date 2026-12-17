"use client";

// 3D models for pieces whose shape is their own (themed collections, the cane lounge chair),
// built to match each product's photo. Same parts and materials as the other models.
import { Box, Fabric, Legs, Wood } from "./models";
import { Drawer } from "./storage";
import { Bed } from "./more";
import { LINEN_DARK } from "./materials";
import { mixHex } from "./finishes";
import { caneWeave } from "./textures";

type P = { l: number; w: number; h: number; wood: string; open: boolean };

function Brass() {
  return <meshStandardMaterial color="#b08d4a" metalness={0.85} roughness={0.32} />;
}

/** Yatra: a steamer trunk on legs, with brass corners, leather straps and a lower shelf. */
export function TrunkTable({ l, w, h, wood }: P) {
  const tb = 0.24;
  const dark = mixHex(wood, "#000000", 0.45);
  return (
    <group>
      {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <Box key={`${sx}${sz}`} size={[0.055, h - tb + 0.02, 0.055]} position={[sx * (l / 2 - 0.035), (h - tb + 0.02) / 2, sz * (w / 2 - 0.035)]}><Wood colour={wood} /></Box>))}
      <Box size={[l - 0.07, 0.028, w - 0.07]} position={[0, 0.1, 0]}><Wood colour={wood} /></Box>
      <Box size={[l, tb, w]} position={[0, h - tb / 2, 0]} radius={0.012}><Wood colour={wood} rough={0.45} /></Box>
      <Box size={[l + 0.003, 0.008, w + 0.003]} position={[0, h - 0.075, 0]}><meshStandardMaterial color={dark} roughness={0.8} /></Box>
      {[-1, 1].flatMap((sx) => [-1, 1].flatMap((sz) => [h - 0.02, h - tb + 0.02].map((y) => (
        <Box key={`c${sx}${sz}${y}`} size={[0.05, 0.045, 0.05]} position={[sx * (l / 2 - 0.022), y, sz * (w / 2 - 0.022)]}><Brass /></Box>
      ))))}
      {[-0.28, 0.28].map((fx) => (
        <group key={fx}>
          <Box size={[0.06, 0.006, w + 0.012]} position={[l * fx, h + 0.003, 0]}><meshStandardMaterial color="#6b3f24" roughness={0.6} /></Box>
          <Box size={[0.06, tb - 0.02, 0.006]} position={[l * fx, h - tb / 2, w / 2 + 0.003]}><meshStandardMaterial color="#6b3f24" roughness={0.6} /></Box>
          <Box size={[0.07, 0.03, 0.012]} position={[l * fx, h - 0.1, w / 2 + 0.008]}><Brass /></Box>
        </group>
      ))}
      {[-0.12, 0.12].map((fx) => <Box key={`l${fx}`} size={[0.04, 0.055, 0.012]} position={[l * fx, h - 0.075, w / 2 + 0.006]}><Brass /></Box>)}
      {/* a small globe on the shelf, like the photo */}
      <mesh position={[-l * 0.2, 0.1 + 0.014 + 0.11, 0]} castShadow>
        <sphereGeometry args={[0.08, 24, 16]} />
        <meshStandardMaterial color="#c9b78f" roughness={0.6} />
      </mesh>
      <Box size={[0.03, 0.03, 0.03]} position={[-l * 0.2, 0.13, 0]}><Brass /></Box>
    </group>
  );
}

/** Safar: campaign desk with crossed (X) legs, two drawers and brass corner guards. */
export function CampaignDesk({ l, w, h, wood, open }: P) {
  const top = 0.035;
  const apron = 0.13;
  const legH = h - top - apron;
  const span = w - 0.1;
  const len = Math.hypot(span, legH);
  const ang = Math.atan2(legH, span);
  return (
    <group>
      <Box size={[l, top, w]} position={[0, h - top / 2, 0]} radius={0.006}><Wood colour={wood} rough={0.4} /></Box>
      <Box size={[l - 0.02, apron, w - 0.04]} position={[0, h - top - apron / 2, -0.01]}><Wood colour={wood} /></Box>
      {[0, 1].map((i) => (
        <Drawer key={i} open={open} w={(l - 0.12) / 2} h={apron - 0.03} d={w - 0.14} x={-(l - 0.12) / 4 + ((l - 0.12) / 2) * i} y={h - top - apron / 2} z={w / 2 - 0.03} wood={wood} delay={i * 0.15} />
      ))}
      {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <Box key={`b${sx}${sz}`} size={[0.045, 0.045, 0.045]} position={[sx * (l / 2 - 0.018), h - 0.02, sz * (w / 2 - 0.018)]}><Brass /></Box>))}
      {[-1, 1].map((sx) => (
        <group key={sx} position={[sx * (l / 2 - 0.08), legH / 2, 0]}>
          <group rotation={[ang, 0, 0]}><Box size={[0.045, 0.05, len]} position={[0, 0, 0]}><Wood colour={wood} /></Box></group>
          <group rotation={[-ang, 0, 0]}><Box size={[0.045, 0.05, len]} position={[0, 0, 0]}><Wood colour={wood} /></Box></group>
          <Box size={[0.05, 0.05, 0.05]} position={[0, 0, 0]}><Brass /></Box>
        </group>
      ))}
      <Box size={[l - 0.16, 0.035, 0.035]} position={[0, legH / 2, 0]}><Wood colour={wood} /></Box>
      {/* compass and postcards */}
      <mesh position={[-l * 0.28, h + 0.012, 0.02]} castShadow>
        <cylinderGeometry args={[0.045, 0.045, 0.02, 24]} />
        <Brass />
      </mesh>
      <Box size={[0.2, 0.004, 0.13]} position={[-l * 0.05, h + 0.002, 0.05]}><meshStandardMaterial color="#efe4cf" roughness={0.9} /></Box>
    </group>
  );
}

/** Jadugar: tall bookcase with an arched crown, old books, bottles and a lantern. */
export function ArchedBookcase({ l, w, h, wood }: P) {
  const t = 0.03;
  const R = l / 2;
  const hs = h - R;
  const plinth = 0.08;
  const shelves = 5;
  const gap = (hs - plinth) / shelves;
  const segs = 14;
  const seg = (Math.PI * R) / segs;
  const books = ["#6b2a22", "#3f2a1d", "#7a4b2a", "#2f3b2c", "#5a3a28", "#8a6a3f"];
  return (
    <group>
      <Box size={[l + 0.04, plinth, w + 0.03]} position={[0, plinth / 2, 0]}><Wood colour={wood} /></Box>
      <Box size={[t, hs - plinth, w]} position={[-l / 2 + t / 2, plinth + (hs - plinth) / 2, 0]}><Wood colour={wood} /></Box>
      <Box size={[t, hs - plinth, w]} position={[l / 2 - t / 2, plinth + (hs - plinth) / 2, 0]}><Wood colour={wood} /></Box>
      <Box size={[l, hs, 0.012]} position={[0, hs / 2, -w / 2 + 0.006]}><Wood colour={wood} rough={0.7} /></Box>
      <mesh position={[0, hs, -w / 2 + 0.006]} receiveShadow>
        <circleGeometry args={[R, 40, 0, Math.PI]} />
        <Wood colour={wood} rough={0.7} />
      </mesh>
      {Array.from({ length: segs }, (_, i) => {
        const a = (Math.PI * (i + 0.5)) / segs;
        return (
          <group key={i} position={[(R - t / 2) * Math.cos(a), hs + (R - t / 2) * Math.sin(a), 0]} rotation={[0, 0, a]}>
            <Box size={[t, seg * 1.08, w]} position={[0, 0, 0]}><Wood colour={wood} /></Box>
          </group>
        );
      })}
      {Array.from({ length: shelves + 1 }, (_, i) => (
        <Box key={`s${i}`} size={[l - 2 * t, 0.025, w - 0.015]} position={[0, plinth + gap * i, 0.005]}><Wood colour={wood} /></Box>
      ))}
      {Array.from({ length: shelves }, (_, s) =>
        Array.from({ length: 6 + (s % 2) }, (_, b) => {
          const bh = gap * (0.62 + ((b * 29 + s * 11) % 25) / 100);
          return (
            <Box key={`k${s}-${b}`} size={[0.04, bh, w * 0.7]} position={[(s % 2 ? 0.05 : -l / 2 + 0.07) + b * 0.045, plinth + gap * s + 0.0125 + bh / 2, 0]}>
              <meshStandardMaterial color={books[(b + s) % books.length]} roughness={0.8} />
            </Box>
          );
        }),
      )}
      {/* glass bottles and a lantern glow */}
      {[0, 3].map((s) => (
        <mesh key={`g${s}`} position={[l / 2 - 0.14, plinth + gap * s + 0.0125 + 0.09, 0]} castShadow>
          <cylinderGeometry args={[0.03, 0.035, 0.18, 16]} />
          <meshPhysicalMaterial color="#6e4a2a" transmission={0.4} roughness={0.15} />
        </mesh>
      ))}
      <mesh position={[l / 2 - 0.16, plinth + gap * 2 + 0.0125 + 0.09, 0]}>
        <boxGeometry args={[0.09, 0.16, 0.09]} />
        <meshStandardMaterial color="#ffd27a" emissive="#ffb347" emissiveIntensity={0.9} />
      </mesh>
      <pointLight position={[l / 2 - 0.16, plinth + gap * 2 + 0.12, 0.1]} intensity={0.35} distance={0.9} color="#ffb347" />
    </group>
  );
}

/** Rajmahal: king bed with a tall carved headboard, turned posts with finials and a carved footboard. */
export function CarvedBed({ l, w, h, wood }: P) {
  const head = 0.06;
  const carve = mixHex(wood, "#000000", 0.22);
  const face = -l / 2 + head + 0.004;
  const rows = Math.max(3, Math.floor((h - 0.6) / 0.13));
  const cols = Math.max(6, Math.floor((w - 0.2) / 0.14));
  return (
    <group>
      <Bed l={l} w={w} h={h} wood={wood} open={false} />
      {/* carved rosettes on the headboard face */}
      {Array.from({ length: rows }, (_, r) =>
        Array.from({ length: cols }, (_, c) => (
          <mesh key={`${r}-${c}`} position={[face, 0.62 + r * 0.13, -w / 2 + 0.12 + ((w - 0.24) / (cols - 1)) * c]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.038, 0.009, 6, 18]} />
            <meshStandardMaterial color={carve} roughness={0.55} />
          </mesh>
        )),
      )}
      {/* arched crest */}
      <mesh position={[-l / 2 + head / 2, h - 0.06, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[w * 0.34, w * 0.34, head, 40, 1, false, 0, Math.PI]} />
        <Wood colour={wood} />
      </mesh>
      {/* posts and finials */}
      {[-1, 1].map((sz) => (
        <group key={sz}>
          <mesh position={[-l / 2 + head / 2, h / 2 + 0.03, sz * (w / 2 + 0.02)]} castShadow>
            <cylinderGeometry args={[0.04, 0.045, h + 0.06, 16]} />
            <Wood colour={wood} />
          </mesh>
          <mesh position={[-l / 2 + head / 2, h + 0.1, sz * (w / 2 + 0.02)]} castShadow>
            <sphereGeometry args={[0.05, 16, 12]} />
            <Wood colour={wood} />
          </mesh>
        </group>
      ))}
      {/* carved footboard on turned legs */}
      <Box size={[0.05, 0.34, w + 0.04]} position={[l / 2 + 0.025, 0.25, 0]} radius={0.01}><Wood colour={wood} /></Box>
      {Array.from({ length: cols + 2 }, (_, c) => (
        <mesh key={`f${c}`} position={[l / 2 + 0.052, 0.27, -w / 2 + 0.06 + ((w - 0.12) / (cols + 1)) * c]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.04, 0.009, 6, 18]} />
          <meshStandardMaterial color={carve} roughness={0.55} />
        </mesh>
      ))}
      {[-1, 1].map((sz) => (
        <mesh key={`fl${sz}`} position={[l / 2 + 0.025, 0.21, sz * (w / 2 + 0.02)]} castShadow>
          <cylinderGeometry args={[0.04, 0.03, 0.42, 14]} />
          <Wood colour={wood} />
        </mesh>
      ))}
    </group>
  );
}

/** Wazir: high wingback with rolled arms and a buttoned back. */
export function Wingback({ l, w, h, wood }: P) {
  const leg = 0.14;
  const seatTop = 0.42;
  return (
    <group>
      <Legs l={l - 0.06} w={w - 0.06} h={leg} colour={wood} r={0.028} inset={0.05} />
      <Box size={[l - 0.02, 0.05, w - 0.02]} position={[0, leg + 0.025, 0]} radius={0.01}><Wood colour={wood} /></Box>
      <Box size={[l - 0.04, seatTop - leg - 0.05, w - 0.04]} position={[0, leg + 0.05 + (seatTop - leg - 0.05) / 2, 0]} radius={0.04}><Fabric colour={LINEN_DARK} /></Box>
      <Box size={[l - 0.26, 0.12, w - 0.24]} position={[0, seatTop + 0.05, 0.08]} radius={0.05}><Fabric /></Box>
      <Box size={[l - 0.16, h - seatTop, 0.17]} position={[0, seatTop + (h - seatTop) / 2, -w / 2 + 0.09]} radius={0.06}><Fabric /></Box>
      {[0, 1, 2].flatMap((r) => [-1, 0, 1].map((c) => (
        <mesh key={`${r}${c}`} position={[c * 0.13, seatTop + 0.22 + r * 0.15, -w / 2 + 0.18]}>
          <sphereGeometry args={[0.012, 10, 8]} />
          <Fabric colour={LINEN_DARK} />
        </mesh>
      )))}
      {[-1, 1].map((sx) => (
        <group key={sx}>
          {/* wing */}
          <Box size={[0.1, h - seatTop - 0.12, w * 0.5]} position={[sx * (l / 2 - 0.05), seatTop + 0.12 + (h - seatTop - 0.12) / 2, -w / 2 + w * 0.25]} radius={0.045}><Fabric /></Box>
          {/* rolled arm */}
          <Box size={[0.11, 0.22, w * 0.72]} position={[sx * (l / 2 - 0.055), seatTop + 0.08, w * 0.13]} radius={0.04}><Fabric /></Box>
          <mesh position={[sx * (l / 2 - 0.055), seatTop + 0.2, w * 0.13]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.068, 0.068, w * 0.72, 20]} />
            <Fabric />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Neem: low lounge chair with a wooden frame, angled arms, a woven cane back and a seat cushion. */
export function CaneLounge({ l, w, h, wood }: P) {
  const armH = 0.58;
  return (
    <group>
      {[-1, 1].map((sx) => (
        <group key={sx}>
          <Box size={[0.05, armH, 0.05]} position={[sx * (l / 2 - 0.04), armH / 2, w / 2 - 0.08]}><Wood colour={wood} /></Box>
          <group position={[sx * (l / 2 - 0.04), h / 2, -w / 2 + 0.12]} rotation={[-0.22, 0, 0]}>
            <Box size={[0.05, h, 0.05]} position={[0, 0, 0]}><Wood colour={wood} /></Box>
          </group>
          <Box size={[0.07, 0.035, w - 0.02]} position={[sx * (l / 2 - 0.04), armH + 0.017, 0]} radius={0.012}><Wood colour={wood} rough={0.4} /></Box>
          <Box size={[0.04, 0.05, w - 0.16]} position={[sx * (l / 2 - 0.04), 0.14, -0.02]}><Wood colour={wood} /></Box>
        </group>
      ))}
      <Box size={[l - 0.09, 0.05, w - 0.18]} position={[0, 0.3, -0.02]}><Wood colour={wood} /></Box>
      <Box size={[l - 0.12, 0.12, w - 0.24]} position={[0, 0.385, 0.01]} radius={0.045}><Fabric /></Box>
      <group position={[0, 0.66, -w / 2 + 0.16]} rotation={[-0.22, 0, 0]}>
        <Box size={[l - 0.09, 0.5, 0.035]} position={[0, 0, 0]}><Wood colour={wood} /></Box>
        <mesh position={[0, 0, 0.019]}>
          <planeGeometry args={[l - 0.19, 0.4]} />
          <meshStandardMaterial map={caneWeave()} color="#ffffff" roughness={0.8} />
        </mesh>
      </group>
      <Box size={[0.36, 0.28, 0.11]} position={[0.04, 0.58, -w / 2 + 0.25]} radius={0.05}><Fabric colour="#7d8559" /></Box>
    </group>
  );
}
