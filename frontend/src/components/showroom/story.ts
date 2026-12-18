// The five scroll beats of the showroom story and the chair pose at each one.
// Progress p runs from 0 (top of the story) to 1 (end). Poses in between are blended smoothly.

export type Pose = {
  turn: number; // chair rotation around Y, radians (0 = facing the camera)
  explode: number; // 0 = assembled, 1 = parts fully apart
  x: number; // sideways offset so the chair sits beside the text on wide screens
  zoom: number; // camera distance in metres
  lift: number; // camera height
  aim: number; // height the camera looks at (lower = chair sits higher on screen)
};

export const BEATS: { at: number; pose: Pose }[] = [
  { at: 0, pose: { turn: -0.55, explode: 0, x: 0.55, zoom: 3.9, lift: 0.8, aim: 0.42 } }, // hero
  { at: 0.25, pose: { turn: -Math.PI / 2, explode: 0, x: -0.55, zoom: 3.7, lift: 0.6, aim: 0.42 } }, // side profile
  { at: 0.5, pose: { turn: -0.75, explode: 1, x: 0.5, zoom: 4.7, lift: 1.0, aim: 0.42 } }, // exploded
  { at: 0.75, pose: { turn: -0.25, explode: 0, x: -0.5, zoom: 3.9, lift: 0.75, aim: 0.42 } }, // reassembled
  { at: 1, pose: { turn: -0.5, explode: 0, x: 0, zoom: 4.9, lift: 0.75, aim: 0.02 } }, // hero again, centred over the button
];

const ease = (t: number) => t * t * (3 - 2 * t);

export function poseAt(p: number): Pose {
  const q = Math.min(1, Math.max(0, p));
  let i = 0;
  while (i < BEATS.length - 2 && q > BEATS[i + 1].at) i++;
  const a = BEATS[i], b = BEATS[i + 1];
  const t = ease((q - a.at) / (b.at - a.at));
  const mix = (k: keyof Pose) => a.pose[k] + (b.pose[k] - a.pose[k]) * t;
  return { turn: mix("turn"), explode: mix("explode"), x: mix("x"), zoom: mix("zoom"), lift: mix("lift"), aim: mix("aim") };
}

/** Which beat's text should show at progress p (nearest beat). */
export function beatAt(p: number) {
  let best = 0;
  for (let i = 1; i < BEATS.length; i++) if (Math.abs(BEATS[i].at - p) < Math.abs(BEATS[best].at - p)) best = i;
  return best;
}
