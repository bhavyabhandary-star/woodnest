"use client";

import { Canvas, type ThreeEvent } from "@react-three/fiber";
import { ContactShadows, Html, OrbitControls } from "@react-three/drei";
import { useMemo, useRef, useState } from "react";
import { StudioLight } from "./StudioLight";
import { CanvasTexture, Plane, RepeatWrapping, SRGBColorSpace, Vector3 } from "three";
import type { Product } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { FabricColours, FurnitureModel } from "./models";
import { fabricsFor } from "./finishes";
import { ArchedBookcase, CaneLounge, TrunkTable, Wingback } from "./themed";
import { viewerKind } from "./viewerInfo";
import { modelKind, woodColour } from "./materials";
import { clampToRoom, halfExtents, type Placed } from "./layout";

const WALL_H = 2.7;
const WALL_T = 0.08;

function usePlankTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const g = c.getContext("2d")!;
    const tones = ["#c9a77c", "#c4a174", "#cfae84", "#bf9b6d", "#c7a578"];
    const plankH = 64;
    for (let row = 0; row < 512 / plankH; row++) {
      let x = row % 2 ? -140 : 0;
      while (x < 512) {
        const w = 180 + ((row * 97 + x) % 120);
        g.fillStyle = tones[(row + Math.abs(x)) % tones.length];
        g.fillRect(x, row * plankH, w, plankH);
        g.strokeStyle = "rgba(80,55,30,0.25)";
        g.strokeRect(x + 0.5, row * plankH + 0.5, w, plankH);
        g.strokeStyle = "rgba(90,60,30,0.08)";
        for (let k = 0; k < 6; k++) {
          g.beginPath();
          const y = row * plankH + 8 + k * 9;
          g.moveTo(x, y);
          g.bezierCurveTo(x + w / 3, y + 3, x + (2 * w) / 3, y - 3, x + w, y);
          g.stroke();
        }
        x += w;
      }
    }
    const t = new CanvasTexture(c);
    t.wrapS = t.wrapT = RepeatWrapping;
    t.colorSpace = SRGBColorSpace;
    return t;
  }, []);
}

function RoomShell({ l, w }: { l: number; w: number }) {
  const planks = usePlankTexture();
  planks.repeat.set(l / 1.6, w / 1.6);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[l, w]} />
        <meshStandardMaterial map={planks} roughness={0.75} />
      </mesh>
      {/* back wall */}
      <mesh position={[0, WALL_H / 2, -w / 2 - WALL_T / 2]} receiveShadow>
        <boxGeometry args={[l + WALL_T * 2, WALL_H, WALL_T]} />
        <meshStandardMaterial color="#efe6d8" roughness={0.95} />
      </mesh>
      {/* left wall with a window */}
      <mesh position={[-l / 2 - WALL_T / 2, WALL_H / 2, 0]} receiveShadow>
        <boxGeometry args={[WALL_T, WALL_H, w]} />
        <meshStandardMaterial color="#e9dfcf" roughness={0.95} />
      </mesh>
      <group position={[-l / 2 + 0.002, 1.45, 0]} rotation={[0, Math.PI / 2, 0]}>
        <mesh>
          <planeGeometry args={[Math.min(1.6, w * 0.45) + 0.1, 1.6]} />
          <meshStandardMaterial color="#6b4a33" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0, 0.003]}>
          <planeGeometry args={[Math.min(1.6, w * 0.45), 1.5]} />
          <meshStandardMaterial color="#dfe9e4" emissive="#f4ead2" emissiveIntensity={0.55} />
        </mesh>
        <mesh position={[0, 0, 0.006]}>
          <planeGeometry args={[0.04, 1.5]} />
          <meshStandardMaterial color="#6b4a33" />
        </mesh>
        {/* linen curtains */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * (Math.min(1.6, w * 0.45) / 2 + 0.18), -0.1, 0.06]}>
            <boxGeometry args={[0.32, 2.3, 0.05]} />
            <meshStandardMaterial color="#ece2cf" roughness={1} />
          </mesh>
        ))}
      </group>
      {/* skirting */}
      <mesh position={[0, 0.04, -w / 2 + 0.005]}>
        <boxGeometry args={[l, 0.08, 0.01]} />
        <meshStandardMaterial color="#d9cdb9" />
      </mesh>
      {/* jute rug */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0.1]} receiveShadow>
        <planeGeometry args={[Math.min(2.6, l * 0.6), Math.min(1.8, w * 0.5)]} />
        <meshStandardMaterial color="#cdb48c" roughness={1} />
      </mesh>
    </group>
  );
}

type ItemProps = {
  placed: Placed;
  product: Product;
  selected: boolean;
  clash: boolean;
  open: boolean;
  roomL: number;
  roomW: number;
  onSelect: () => void;
  onMove: (x: number, z: number) => void;
  setDragging: (v: boolean) => void;
};

const FLOOR = new Plane(new Vector3(0, 1, 0), 0);

function Item({ placed, product, selected, clash, open, roomL, roomW, onSelect, onMove, setDragging }: ItemProps) {
  const kind = modelKind(product.category)!;
  const drag = useRef<{ dx: number; dz: number } | null>(null);
  const [hx, hz] = halfExtents(product, placed.rot);
  const hit = new Vector3();

  function down(e: ThreeEvent<PointerEvent>) {
    e.stopPropagation();
    onSelect();
    if (e.ray.intersectPlane(FLOOR, hit)) drag.current = { dx: placed.x - hit.x, dz: placed.z - hit.z };
    (e.target as Element).setPointerCapture(e.pointerId);
    setDragging(true);
  }
  function move(e: ThreeEvent<PointerEvent>) {
    if (!drag.current) return;
    e.stopPropagation();
    if (e.ray.intersectPlane(FLOOR, hit)) {
      const [x, z] = clampToRoom(hit.x + drag.current.dx, hit.z + drag.current.dz, product, placed.rot, roomL, roomW);
      onMove(x, z);
    }
  }
  function up(e: ThreeEvent<PointerEvent>) {
    drag.current = null;
    (e.target as Element).releasePointerCapture(e.pointerId);
    setDragging(false);
  }

  return (
    <group position={[placed.x, 0, placed.z]}>
      <group rotation={[0, (-placed.rot * Math.PI) / 180, 0]} onPointerDown={down} onPointerMove={move} onPointerUp={up}>
        <FabricColours.Provider value={fabricsFor(product)[0]}>
          {(() => {
            // pieces with a shape of their own use the same model as their product page
            const d = { l: product.lengthCm / 100, w: product.widthCm / 100, h: product.heightCm / 100, wood: woodColour(product.finish), open };
            switch (viewerKind(product)) {
              case "trunkTable":
                return <TrunkTable {...d} />;
              case "wingback":
                return <Wingback {...d} />;
              case "caneChair":
                return <CaneLounge {...d} />;
              case "archedBookcase":
                return <ArchedBookcase {...d} />;
              default:
                return <FurnitureModel kind={kind} lengthCm={product.lengthCm} widthCm={product.widthCm} heightCm={product.heightCm} wood={d.wood} open={open} chess={/chess/i.test(product.name)} />;
            }
          })()}
        </FabricColours.Provider>
      </group>
      {(selected || clash) && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]}>
          <planeGeometry args={[hx * 2 + 0.06, hz * 2 + 0.06]} />
          <meshBasicMaterial color={clash ? "#b3261e" : "#c8a27a"} transparent opacity={0.35} />
        </mesh>
      )}
      {selected && (
        <Html position={[0, product.heightCm / 100 + 0.25, 0]} center distanceFactor={7} zIndexRange={[30, 0]} style={{ pointerEvents: "none" }}>
          <div className="whitespace-nowrap rounded-lg border border-line bg-surface/95 px-3 py-1.5 text-xs shadow-pop">
            <span className="font-medium">{product.name}</span> · {formatPrice(product.price)}
            <br />
            <span className="text-muted">{product.lengthCm} × {product.widthCm} × {product.heightCm} cm</span>
          </div>
        </Html>
      )}
    </group>
  );
}

export type RoomSceneProps = {
  roomL: number; // cm
  roomW: number; // cm
  items: Placed[];
  products: Record<string, Product>;
  selected: string | null;
  clashes: Set<string>;
  opened: Set<string>;
  onSelect: (key: string | null) => void;
  onMove: (key: string, x: number, z: number) => void;
};

export default function RoomScene({ roomL, roomW, items, products, selected, clashes, opened, onSelect, onMove }: RoomSceneProps) {
  const [dragging, setDragging] = useState(false);
  const l = roomL / 100;
  const w = roomW / 100;
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [l * 0.6 + 0.9, 2.9, w * 0.75 + 1.3], fov: 45 }}
      onPointerMissed={() => onSelect(null)}
      gl={{ preserveDrawingBuffer: true }}
    >
      <color attach="background" args={["#f6f1ea"]} />
      <StudioLight intensity={0.4} />
      <hemisphereLight args={["#fff4e0", "#b89a74", 0.75]} />
      <ambientLight intensity={0.25} color="#fff1dc" />
      <directionalLight
        position={[-l / 2 + 0.5, 4.5, 2.5]}
        intensity={1.6}
        color="#ffe7c4"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-bias={-0.0004}
      />
      <pointLight position={[l / 4, 2.4, w / 4]} intensity={4} distance={8} color="#ffd9a8" />
      <RoomShell l={l} w={w} />
      {items.map((p) =>
        products[p.slug] ? (
          <Item
            key={p.key}
            placed={p}
            product={products[p.slug]}
            selected={selected === p.key}
            clash={clashes.has(p.key)}
            open={opened.has(p.key)}
            roomL={roomL}
            roomW={roomW}
            onSelect={() => onSelect(p.key)}
            onMove={(x, z) => onMove(p.key, x, z)}
            setDragging={setDragging}
          />
        ) : null,
      )}
      <ContactShadows position={[0, 0.002, 0]} scale={Math.max(l, w) * 1.4} opacity={0.35} blur={2.4} far={2} />
      <OrbitControls enabled={!dragging} target={[0, 0.5, 0]} minDistance={2.5} maxDistance={14} maxPolarAngle={Math.PI / 2.15} enableDamping />
    </Canvas>
  );
}
