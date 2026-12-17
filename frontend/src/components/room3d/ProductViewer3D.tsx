"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Html, OrbitControls } from "@react-three/drei";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Vector3, type Group } from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import type { Product } from "@/lib/types";
import { FabricColours, FurnitureModel } from "./models";
import { fabricsFor } from "./finishes";
import { floorPlanks, wallPlaster } from "./textures";
import { mixHex } from "./finishes";
import { BookcaseWithDoors, Chest, Dresser, Sideboard, Wardrobe } from "./storage";
import { Bed, Bench, ChairPair, CornerDesk, Desk, DiningSet, DiningTable, OfficeChair, WallShelves } from "./more";
import { modelKind, woodColour } from "./materials";
import { StudioLight } from "./StudioLight";
import { viewerKind } from "./viewerInfo";
import { ArchedBookcase, CampaignDesk, CaneLounge, CarvedBed, TrunkTable, Wingback } from "./themed";

function Model({ p, open, wood }: { p: Product; open: boolean; wood: string }) {
  const d = { l: p.lengthCm / 100, w: p.widthCm / 100, h: p.heightCm / 100, wood, open };
  switch (viewerKind(p)) {
    case "wardrobe":
      return <Wardrobe {...d} />;
    case "dresser":
      return <Dresser {...d} />;
    case "bedside":
      return <Chest {...d} drawers={1} shelfBelow />;
    case "drawers":
      return <Chest {...d} drawers={/drawer chest/i.test(p.name) ? 4 : 3} legs={0.06} />;
    case "bookcaseDoors":
      return <BookcaseWithDoors {...d} />;
    case "sideboard":
      return <Sideboard {...d} />;
    case "storageBed":
      return <Bed {...d} storage />;
    case "slattedBed":
      return <Bed {...d} slatted />;
    case "bed":
      return <Bed {...d} />;
    case "table":
      return <DiningTable {...d} />;
    case "roundTable":
      return <DiningTable {...d} round />;
    case "diningSet":
      return <DiningSet {...d} />;
    case "chairPair":
      return <ChairPair {...d} />;
    case "bench":
      return <Bench {...d} />;
    case "desk":
      return <Desk {...d} />;
    case "cornerDesk":
      return <CornerDesk {...d} />;
    case "officeChair":
      return <OfficeChair {...d} />;
    case "trunkTable":
      return <TrunkTable {...d} />;
    case "campaignDesk":
      return <CampaignDesk {...d} />;
    case "archedBookcase":
      return <ArchedBookcase {...d} />;
    case "carvedBed":
      return <CarvedBed {...d} />;
    case "wingback":
      return <Wingback {...d} />;
    case "caneChair":
      return <CaneLounge {...d} />;
    case "wallShelf":
      return <WallShelves {...d} />;
    default:
      return <FurnitureModel kind={modelKind(p.category)!} lengthCm={p.lengthCm} widthCm={p.widthCm} heightCm={p.heightCm} wood={d.wood} open={open} chess={/chess/i.test(p.name)} />;
  }
}

/** A dimension line that grows from its middle, with end ticks and a label that fades in. */
function Dim({ from, to, label, delay, show }: { from: [number, number, number]; to: [number, number, number]; label: string; delay: number; show: boolean }) {
  const ref = useRef<Group>(null);
  const t = useRef(0);
  const since = useRef<number | null>(null);
  const [labelOn, setLabelOn] = useState(false);
  const a = new Vector3(...from);
  const b = new Vector3(...to);
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const len = a.distanceTo(b);
  const dir = b.clone().sub(a).normalize();
  // orient a unit box along the line's axis
  const axis: "x" | "y" | "z" = Math.abs(dir.x) > 0.9 ? "x" : Math.abs(dir.y) > 0.9 ? "y" : "z";
  useFrame((state, dt) => {
    if (!ref.current) return;
    const now = state.clock.elapsedTime;
    if (show && since.current === null) since.current = now;
    if (!show) since.current = null;
    const target = show && since.current !== null && now - since.current >= delay ? 1 : 0;
    t.current += (target - t.current) * Math.min(1, dt * 6);
    const s = Math.max(0.0001, t.current);
    ref.current.scale.set(axis === "x" ? s : 1, axis === "y" ? s : 1, axis === "z" ? s : 1);
    ref.current.visible = t.current > 0.01;
    const on = t.current > 0.9;
    if (on !== labelOn) setLabelOn(on);
  });
  const size: [number, number, number] = axis === "x" ? [len, 0.006, 0.006] : axis === "y" ? [0.006, len, 0.006] : [0.006, 0.006, len];
  const tick: [number, number, number] = axis === "y" ? [0.06, 0.006, 0.006] : axis === "x" ? [0.006, 0.006, 0.06] : [0.06, 0.006, 0.006];
  const half = len / 2;
  const offset = (k: number): [number, number, number] => (axis === "x" ? [k * half, 0, 0] : axis === "y" ? [0, k * half, 0] : [0, 0, k * half]);
  return (
    <group position={mid.toArray()}>
      <group ref={ref}>
        <mesh><boxGeometry args={size} /><meshBasicMaterial color="#5b3a29" /></mesh>
        <mesh position={offset(-1)}><boxGeometry args={tick} /><meshBasicMaterial color="#5b3a29" /></mesh>
        <mesh position={offset(1)}><boxGeometry args={tick} /><meshBasicMaterial color="#5b3a29" /></mesh>
      </group>
      {labelOn && (
        <Html center zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
          <span className="wn-pop whitespace-nowrap rounded-full bg-primary px-2.5 py-1 text-xs font-semibold text-white shadow-pop tabular-nums">{label}</span>
        </Html>
      )}
    </group>
  );
}

type View = "overview" | "closeup";

/** Glides the camera to the overview or a close-up of the front, then hands control back to the user. */
function CameraRig({ view, l, w, h }: { view: View; l: number; w: number; h: number }) {
  const { camera, controls } = useThree();
  const moving = useRef(true);
  useEffect(() => {
    moving.current = true;
  }, [view]);
  useFrame((_, dt) => {
    if (!moving.current) return;
    const size = Math.max(l, h, w);
    const overview = new Vector3(size * 1.15 + 0.4, h * 0.75 + size * 0.45, size * 1.6 + 0.6);
    const centre = new Vector3(0, h * 0.45, 0);
    // close-up: same angle, about two-thirds of the distance, aimed at the front where doors and drawers are
    const target = view === "overview" ? centre : new Vector3(0, h * 0.45, w / 4);
    const pos = view === "overview" ? overview : target.clone().add(overview.clone().sub(centre).multiplyScalar(0.68));
    const k = Math.min(1, dt * 3.2);
    camera.position.lerp(pos, k);
    const c = controls as unknown as OrbitControlsImpl | null;
    if (c) {
      c.target.lerp(target, k);
      c.update();
    }
    if (camera.position.distanceTo(pos) < 0.01) moving.current = false;
  });
  return null;
}

/** Eases from the current colours to the new ones over about 0.7 s, so a finish swap morphs instead of jumping. */
function useMorph(target: string[]) {
  const [shown, setShown] = useState(target);
  const from = useRef(target);
  const key = target.join();
  useEffect(() => {
    const start = performance.now();
    const begin = from.current;
    let raf = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / 700);
      const e = t * t * (3 - 2 * t);
      const next = target.map((c, i) => mixHex(begin[i] ?? c, c, e));
      from.current = next;
      setShown(next);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return shown;
}

/** A corner of the room from our product photos: light oak boards, limewash wall and a skirting board. */
function PhotoRoom({ l, w, h }: { l: number; w: number; h: number }) {
  const floor = floorPlanks();
  const wall = wallPlaster();
  const span = Math.max(l, w) * 3 + 4;
  const back = -w / 2 - 0.35;
  const wallH = Math.max(2.6, h + 1);
  if (floor) floor.repeat.set(span / 2.4, span / 2.4);
  if (wall) wall.repeat.set(span / 3, wallH / 3);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[span, span]} />
        <meshStandardMaterial map={floor} color="#e8d6bd" roughness={0.55} />
      </mesh>
      <mesh position={[0, wallH / 2, back]} receiveShadow>
        <planeGeometry args={[span, wallH]} />
        <meshStandardMaterial map={wall} color="#ffffff" roughness={1} />
      </mesh>
      <mesh position={[0, 0.05, back + 0.008]}>
        <boxGeometry args={[span, 0.1, 0.016]} />
        <meshStandardMaterial color="#f7f2ea" roughness={0.7} />
      </mesh>
    </group>
  );
}

export default function ProductViewer3D({
  product: p,
  open,
  showSize,
  view,
  spin = false,
  finish,
  fabric,
}: {
  product: Product;
  open: boolean;
  showSize: boolean;
  view: View;
  spin?: boolean;
  finish?: string;
  fabric?: { main: string; dark: string } | null;
}) {
  const [wood, fabMain, fabDark] = useMorph([woodColour(finish ?? p.finish), fabric?.main ?? fabricsFor(p)[0].main, fabric?.dark ?? fabricsFor(p)[0].dark]);
  const l = p.lengthCm / 100;
  const w = p.widthCm / 100;
  const h = p.heightCm / 100;
  const gap = 0.12;
  const dims: ReactNode = (
    <>
      <Dim show={showSize} delay={0} from={[-l / 2, 0.005, w / 2 + gap]} to={[l / 2, 0.005, w / 2 + gap]} label={`Length ${p.lengthCm} cm`} />
      <Dim show={showSize} delay={0.25} from={[l / 2 + gap, 0, w / 2 + gap / 2]} to={[l / 2 + gap, h, w / 2 + gap / 2]} label={`Height ${p.heightCm} cm`} />
      <Dim show={showSize} delay={0.5} from={[l / 2 + gap / 2, h + gap / 2, -w / 2]} to={[l / 2 + gap / 2, h + gap / 2, w / 2]} label={`Depth ${p.widthCm} cm`} />
    </>
  );
  return (
    <Canvas shadows dpr={[1, 2]} camera={{ position: [3, 2, 4], fov: 38 }}>
      <color attach="background" args={["#efe6d8"]} />
      <fog attach="fog" args={["#efe6d8", 7, 16]} />
      <StudioLight />
      <hemisphereLight args={["#fff4e0", "#b89a74", 0.55]} />
      <directionalLight position={[-2.5, 4, 3]} intensity={1.6} color="#ffe7c4" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.02} shadow-radius={6} />
      <directionalLight position={[3, 2, 2]} intensity={0.5} color="#fff" />
      <FabricColours.Provider value={{ main: fabMain, dark: fabDark }}>
        <Model p={p} open={open} wood={wood} />
      </FabricColours.Provider>
      {dims}
      <PhotoRoom l={l} w={w} h={h} />
      <ContactShadows position={[0, 0.002, 0]} scale={Math.max(l, w) * 2.5 + 1} opacity={0.7} blur={2.2} far={1.6} resolution={1024} />
      <OrbitControls makeDefault enableDamping autoRotate={spin} autoRotateSpeed={2.2} minDistance={0.4} maxDistance={8} maxPolarAngle={Math.PI / 2.05} />
      <CameraRig view={view} l={l} w={w} h={h} />
    </Canvas>
  );
}
