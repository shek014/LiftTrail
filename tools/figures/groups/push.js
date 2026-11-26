// Presses, push-ups, raises and flys.

import { STAND, BENCH, feet, stand, onBench, onFloor, seated } from "./poses.js";

// Hand positions relative to the chest, for pressing in any body position: at the chest, and
// pushed out in front of it (or overhead when standing).
const atChest = (w = 0.24) => ({ at: [w, 0.3, 0.2], pole: [1, -1, 0] });
const lockedOut = (w = 0.2) => ({ at: [w, 0.33, 0.62], pole: [1, -1, 0] });
const press = (props, base, w = 0.24, extra = {}) => ({ props, a: { ...base, arms: atChest(w) }, b: { ...base, arms: lockedOut(w - 0.04) }, ...extra });

const dumbbells = (grip = "across") => [["dumbbell", { hand: "L", grip }], ["dumbbell", { hand: "R", grip }]];
const kettlebells = (hold = "hang") => [["kettlebell", { hand: "L", hold }], ["kettlebell", { hand: "R", hold }]];

/** Lying back on a bench whose back rest is at angle degrees (negative for a decline). */
function onAngledBench(angle, rest = {}) {
  if (angle === 0) return onBench(rest);
  return {
    pelvis: { at: [0, BENCH + 0.12, 0.3], turn: [-90 + angle, 0, 0] },
    legs: angle < 0 ? { to: [0.12, 0.3, 0.72], pole: [0.2, 1, 0.3], flat: false } : { to: [0.22, 0.07, 0.75], pole: [0.3, 1, 0.3] },
    head: [10, 0, 0],
    ...rest,
  };
}
const bench = (angle) => [["bench", { at: [0, 0, 0], angle, seat: 0.4 }], ...(angle < 0 ? [["block", { at: [0, 0.22, 0.72], size: [0.4, 0.1, 0.1] }]] : [])];

/**
 * A push-up with the hands at handY and the feet at footY (the tops of whatever they rest on). Works
 * out the body's angle so it stays straight from the ankles to the shoulders.
 */
function pushUp({ handY = 0.04, footY = 0, width = 0.25 } = {}) {
  const toShoulder = 1.385, toPelvis = 0.93;
  const ankle = { y: footY + 0.07, z: 0 };
  const handsZ = toShoulder * Math.cos(Math.asin(THREE_clamp((handY + 0.64 - ankle.y) / toShoulder)));
  const pose = (shoulderY) => {
    const angle = Math.asin(THREE_clamp((shoulderY - ankle.y) / toShoulder));
    return {
      pelvis: { at: [0, ankle.y + toPelvis * Math.sin(angle), toPelvis * Math.cos(angle)], turn: [90 - (angle * 180) / Math.PI, 0, 0] },
      legs: { to: [0.09, ankle.y, ankle.z], pole: [0, -1, 0], flat: false, point: -5 },
      head: [-8, 0, 0],
      arms: { to: [width, handY, handsZ], pole: [1, 0.3, 0] },
    };
  };
  return { a: pose(handY + 0.64), b: pose(handY + 0.24) };
}
const THREE_clamp = (x) => Math.max(-1, Math.min(1, x));

/** Arms out to the sides or in front, by joint angles. */
const raise = (from, to, base = stand({})) => ({ a: { ...base, arms: from }, b: { ...base, arms: to } });
const lateralA = { flex: 6, abduct: 12, bend: 12 };
const lateralB = { flex: 10, abduct: 86, bend: 12 };
const frontA = { flex: 4, abduct: 6, bend: 6 };
const frontB = { flex: 88, abduct: 6, bend: 6 };

// Overhead pressing, relative to the chest.
const atShoulders = (w = 0.26) => ({ at: [w, 0.4, 0.1], pole: [1, -1, -0.2] });
const overhead = (w = 0.17) => ({ at: [w, 0.97, 0.03], pole: [1, 0, 0] });

/** One arm working while the other rests at the side. */
const oneArm = (base, left, rest = { at: [-0.22, -0.22, 0.06], pole: [-0.3, 0, -1] }) => ({ ...base, armL: left, armR: rest });

/** Half kneeling: left knee down, right foot forward. */
const halfKneel = (lean = 4) => ({
  pelvis: { at: [0, 0.6, 0], turn: [lean, 0, 0] },
  legL: { to: [0.12, 0.08, -0.45], pole: [0, -0.4, 1], flat: false, point: 70 },
  legR: { to: [-0.14, 0.07, 0.5], pole: [0, 0.3, 1] },
});

const flyOpen = (w = 0.72) => ({ at: [w, 0.26, 0.15], pole: [0, -1, -0.3] });
const flyClosed = (w = 0.1) => ({ at: [w, 0.32, 0.58], pole: [1, -1, 0] });

/** Parallel bars at about chest height, for dips. */
const dipBars = [
  ["post", { from: [0.27, 1.2, -0.35], to: [0.27, 1.2, 0.35] }], ["post", { from: [-0.27, 1.2, -0.35], to: [-0.27, 1.2, 0.35] }],
  ["post", { from: [0.27, 0, 0.3], to: [0.27, 1.2, 0.3] }], ["post", { from: [-0.27, 0, 0.3], to: [-0.27, 1.2, 0.3] }],
  ["post", { from: [0.27, 0, -0.3], to: [0.27, 1.2, -0.3] }], ["post", { from: [-0.27, 0, -0.3], to: [-0.27, 1.2, -0.3] }],
];

/** Sitting upright against a near-vertical back rest. */
const uprightBench = [["block", { at: [0, 0, 0.02], size: [0.42, BENCH, 0.4] }], ["block", { at: [0, BENCH, -0.2], size: [0.42, 0.75, 0.08], turn: -6 }]];
const uprightSeat = { pelvis: { at: [0, BENCH + 0.1, 0], turn: [-6, 0, 0] }, legs: { to: [0.2, 0.07, 0.5], pole: [0.2, 0.3, 1] } };

export const PUSH = [
  // ---- Lying presses ----
  { id: "decline_dumbbell_bench_press", view: 70, ...press([...bench(-18), ...dumbbells()], onAngledBench(-18)) },
  { id: "close_grip_dumbbell_press", view: 70, ...press([...bench(0), ...dumbbells("neutral")], onBench(), 0.1) },
  { id: "close_grip_ez_bar_press", view: 70, ...press([...bench(0), ["barbell", { length: 1.3, plates: 0.18 }]], onBench(), 0.14) },
  { id: "barbell_floor_press", view: 70, ...press([["barbell", {}]], onFloor(), 0.3) },
  { id: "dumbbell_floor_press", view: 70, ...press(dumbbells(), onFloor(), 0.26) },
  { id: "kettlebell_floor_press", view: 70, ...press(kettlebells("rack"), onFloor(), 0.26) },
  {
    id: "incline_machine_chest_press", view: 60,
    props: [["block", { at: [0, 0, 0.02], size: [0.42, BENCH, 0.4] }], ["block", { at: [0, 0.48, -0.2], size: [0.42, 0.75, 0.08], turn: -28 }], ["grip", { hand: "L" }], ["grip", { hand: "R" }]],
    a: { ...seated({ lean: -28, feetZ: 0.45 }), arms: atChest(0.26) },
    b: { ...seated({ lean: -28, feetZ: 0.45 }), arms: lockedOut(0.2) },
  },
  {
    id: "cable_chest_press", view: 35,
    props: [["cable", { at: [0.75, 0, -0.5], height: 1.3, to: "handL", handle: "d" }], ["cable", { at: [-0.75, 0, -0.5], height: 1.3, to: "handR", handle: "d" }]],
    a: { ...stand({ lean: 10 }), legL: { to: [0.12, 0.07, 0.3] }, legR: { to: [-0.12, 0.07, -0.25] }, arms: atChest(0.28) },
    b: { ...stand({ lean: 10 }), legL: { to: [0.12, 0.07, 0.3] }, legR: { to: [-0.12, 0.07, -0.25] }, arms: lockedOut(0.12) },
  },
  {
    id: "band_chest_press", view: 60,
    props: [["post", { from: [0, 0, -0.55], to: [0, 1.6, -0.55], width: 0.1 }], ["band", { from: [0, 1.3, -0.5], to: "handL" }], ["band", { from: [0, 1.3, -0.5], to: "handR" }]],
    a: { ...stand({ lean: 10 }), legL: { to: [0.12, 0.07, 0.3] }, legR: { to: [-0.12, 0.07, -0.25] }, arms: atChest(0.26) },
    b: { ...stand({ lean: 10 }), legL: { to: [0.12, 0.07, 0.3] }, legR: { to: [-0.12, 0.07, -0.25] }, arms: lockedOut(0.14) },
  },
  {
    id: "landmine_chest_press", view: 65,
    props: [["landmine", { pivot: [0, 0.05, 1.9] }]],
    a: { ...stand({ lean: 18 }), legL: { to: [0.13, 0.07, 0.25] }, legR: { to: [-0.13, 0.07, -0.3] }, arms: { at: [0.04, 0.25, 0.22], pole: [1, -1, 0] } },
    b: { ...stand({ lean: 18 }), legL: { to: [0.13, 0.07, 0.25] }, legR: { to: [-0.13, 0.07, -0.3] }, arms: { at: [0.04, 0.38, 0.6], pole: [1, -1, 0] } },
  },

  // ---- Push-ups ----
  { id: "incline_push_up", view: 85, props: [["block", { at: [0, 0, 0.92], size: [0.9, BENCH, 0.35], color: 0x7c7c7c }]], ...pushUp({ handY: BENCH + 0.03 }) },
  { id: "decline_push_up", view: 85, props: [["block", { at: [0, 0, 0], size: [0.6, BENCH, 0.35], color: 0x7c7c7c }]], ...pushUp({ footY: BENCH }) },
  { id: "diamond_push_up", view: 70, ...pushUp({ width: 0.05 }) },

  // ---- Overhead presses ----
  { id: "single_arm_dumbbell_press", view: 30, props: [["dumbbell", { hand: "L", grip: "neutral" }]], a: oneArm(stand({}), atShoulders()), b: oneArm(stand({}), overhead()) },
  { id: "kettlebell_press", view: 30, props: [["kettlebell", { hand: "L", hold: "rack" }]], a: oneArm(stand({}), atShoulders(0.2)), b: oneArm(stand({}), overhead(0.15)) },
  {
    id: "cable_shoulder_press", view: 30,
    props: [["cable", { at: [0.45, 0, -0.35], height: 0.15, to: "handL", handle: "d" }], ["cable", { at: [-0.45, 0, -0.35], height: 0.15, to: "handR", handle: "d" }]],
    a: { ...stand({}), arms: atShoulders() }, b: { ...stand({}), arms: overhead() },
  },
  {
    id: "band_shoulder_press", view: 30,
    props: [["band", { from: "ankleL", to: "handL" }], ["band", { from: "ankleR", to: "handR" }]],
    a: { ...stand({}), arms: atShoulders() }, b: { ...stand({}), arms: overhead() },
  },
  {
    id: "half_kneeling_landmine_press", view: 60,
    props: [["landmine", { pivot: [-0.05, 0.05, 1.6], hand: "handR" }]],
    a: { ...halfKneel(), armR: { at: [-0.12, 0.38, 0.18], pole: [-1, -1, 0] }, armL: { at: [0.22, -0.2, 0.08], pole: [0.3, 0, -1] } },
    b: { ...halfKneel(8), armR: { at: [-0.05, 0.65, 0.5], pole: [-1, -1, 0] }, armL: { at: [0.22, -0.2, 0.08], pole: [0.3, 0, -1] } },
  },

  // ---- Raises ----
  { id: "kettlebell_lateral_raise", view: 15, props: kettlebells(), ...raise(lateralA, lateralB) },
  { id: "kettlebell_front_raise", view: 60, props: kettlebells(), ...raise(frontA, frontB) },
  { id: "barbell_front_raise", view: 60, props: [["barbell", {}]], ...raise({ at: [0.24, -0.24, 0.15], pole: [0.3, 0, -1] }, { at: [0.24, 0.35, 0.6], pole: [0.3, -1, 0] }) },
  { id: "band_lateral_raise", view: 15, props: [["band", { from: "ankleL", to: "handL" }], ["band", { from: "ankleR", to: "handR" }]], ...raise(lateralA, lateralB) },
  { id: "band_front_raise", view: 60, props: [["band", { from: "ankleL", to: "handL" }], ["band", { from: "ankleR", to: "handR" }]], ...raise(frontA, frontB) },
  {
    id: "cable_front_raise", view: 60,
    props: [["cable", { at: [0, 0, -0.45], height: 0.1, to: "hands", handle: "rope" }]],
    ...raise({ at: [0.06, -0.24, 0.16], pole: [0.3, 0, -1] }, { at: [0.06, 0.35, 0.6], pole: [0.3, -1, 0] }),
  },
  {
    id: "cable_lateral_raise", view: 15,
    props: [["cable", { at: [-0.4, 0, 0.05], height: 0.1, to: "handL", handle: "d" }], ["cable", { at: [0.4, 0, 0.05], height: 0.1, to: "handR", handle: "d", tower: false }]],
    a: { ...stand({}), armL: { at: [-0.05, -0.2, 0.15], pole: [0, 0, -1] }, armR: { at: [0.05, -0.22, 0.12], pole: [0, 0, -1] } },
    b: { ...stand({}), armL: { at: [0.78, 0.36, 0.1], pole: [0, -1, -0.3] }, armR: { at: [-0.78, 0.36, 0.1], pole: [0, -1, -0.3] } },
  },
  {
    id: "single_arm_cable_lateral_raise", view: 15,
    props: [["cable", { at: [-0.45, 0, 0.05], height: 0.1, to: "handL", handle: "d" }]],
    a: { ...stand({}), armL: { at: [-0.05, -0.2, 0.15], pole: [0, 0, -1] }, armR: { at: [-0.3, 0.1, 0.0], pole: [-1, 0, 0] } },
    b: { ...stand({}), armL: { at: [0.78, 0.36, 0.1], pole: [0, -1, -0.3] }, armR: { at: [-0.3, 0.1, 0.0], pole: [-1, 0, 0] } },
  },
  {
    id: "machine_lateral_raise", view: 15,
    props: [["block", { at: [0, 0, -0.02], size: [0.4, BENCH + 0.05, 0.4] }], ["block", { at: [0, 0.6, -0.25], size: [0.4, 0.7, 0.08] }],
      ["pad", { at: { of: "elbowL", add: [0, 0, 0] }, size: [0.06, 0.18, 0.12] }], ["pad", { at: { of: "elbowR", add: [0, 0, 0] }, size: [0.06, 0.18, 0.12] }]],
    ...raise({ flex: 6, abduct: 14, bend: 80 }, { flex: 6, abduct: 86, bend: 80 }, seated({ height: BENCH + 0.05, feetZ: 0.4 })),
  },
  {
    id: "landmine_lateral_raise", view: 15,
    props: [["landmine", { pivot: [-1.3, 0.05, 0.1], hand: "handL" }]],
    a: { ...stand({}), armL: { at: [-0.06, -0.2, 0.15], pole: [0, 0, -1] }, armR: { at: [-0.25, -0.1, 0.05], pole: [-1, 0, -0.5] } },
    b: { ...stand({}), armL: { at: [0.76, 0.3, 0.12], pole: [0, -1, -0.3] }, armR: { at: [-0.25, -0.1, 0.05], pole: [-1, 0, -0.5] } },
  },

  // ---- Flys ----
  { id: "decline_dumbbell_fly", view: 20, elevation: 25, props: [...bench(-18), ...dumbbells("neutral")], a: { ...onAngledBench(-18), arms: flyOpen() }, b: { ...onAngledBench(-18), arms: flyClosed() } },
  {
    id: "incline_cable_fly", view: 20, elevation: 20,
    props: [...bench(35), ["cable", { at: [0.9, 0, -0.05], height: 0.15, to: "handL", handle: "d" }], ["cable", { at: [-0.9, 0, -0.05], height: 0.15, to: "handR", handle: "d" }]],
    a: { ...onAngledBench(35), arms: flyOpen() }, b: { ...onAngledBench(35), arms: flyClosed() },
  },
  {
    id: "low_cable_fly", view: 20,
    props: [["cable", { at: [0.85, 0, 0.1], height: 0.15, to: "handL", handle: "d" }], ["cable", { at: [-0.85, 0, 0.1], height: 0.15, to: "handR", handle: "d" }]],
    a: { ...stand({ lean: 5 }), arms: { at: [0.55, -0.2, 0.15], pole: [0, -1, -1] } },
    b: { ...stand({ lean: 5 }), arms: { at: [0.08, 0.3, 0.55], pole: [1, -1, 0] } },
  },
  // ---- Bench presses ----
  { id: "barbell_bench_press", view: 70, ...press([...bench(0), ["barbell", {}]], onBench(), 0.3) },
  { id: "incline_barbell_bench_press", view: 70, ...press([...bench(30), ["barbell", {}]], onAngledBench(30), 0.3) },
  { id: "decline_barbell_bench_press", view: 70, ...press([...bench(-18), ["barbell", {}]], onAngledBench(-18), 0.3) },
  { id: "smith_machine_bench_press", view: 60, ...press([...bench(0), ["smith", {}]], onBench(), 0.3) },
  { id: "incline_smith_machine_bench_press", view: 60, ...press([...bench(30), ["smith", {}]], onAngledBench(30), 0.3) },
  { id: "decline_smith_machine_bench_press", view: 60, ...press([...bench(-18), ["smith", {}]], onAngledBench(-18), 0.3) },
  { id: "close_grip_bench_press", view: 70, ...press([...bench(0), ["barbell", {}]], onBench(), 0.15) },
  { id: "close_grip_smith_machine_bench_press", view: 60, ...press([...bench(0), ["smith", {}]], onBench(), 0.15) },
  { id: "dumbbell_bench_press", view: 70, ...press([...bench(0), ...dumbbells()], onBench(), 0.27) },
  { id: "incline_dumbbell_bench_press", view: 70, ...press([...bench(30), ...dumbbells()], onAngledBench(30), 0.27) },
  {
    id: "single_arm_dumbbell_bench_press", view: 60, props: [...bench(0), ["dumbbell", { hand: "L" }]],
    a: oneArm(onBench(), atChest(0.27), { at: [-0.24, 0.1, 0.05], pole: [-1, 0, 0] }),
    b: oneArm(onBench(), lockedOut(0.2), { at: [-0.24, 0.1, 0.05], pole: [-1, 0, 0] }),
  },
  {
    id: "machine_chest_press", view: 55,
    props: [["block", { at: [0, 0, 0.02], size: [0.42, BENCH, 0.4] }], ["block", { at: [0, 0.5, -0.2], size: [0.42, 0.8, 0.08], turn: -8 }], ["grip", { hand: "L" }], ["grip", { hand: "R" }]],
    a: { ...seated({ lean: -8, feetZ: 0.45 }), arms: atChest(0.27) },
    b: { ...seated({ lean: -8, feetZ: 0.45 }), arms: lockedOut(0.22) },
  },

  // ---- More flys ----
  { id: "dumbbell_fly", view: 20, elevation: 25, props: [...bench(0), ...dumbbells("neutral")], a: { ...onBench(), arms: flyOpen() }, b: { ...onBench(), arms: flyClosed() } },
  { id: "incline_dumbbell_fly", view: 20, elevation: 20, props: [...bench(35), ...dumbbells("neutral")], a: { ...onAngledBench(35), arms: flyOpen() }, b: { ...onAngledBench(35), arms: flyClosed() } },
  {
    id: "pec_deck", view: 20,
    props: [["block", { at: [0, 0, 0.02], size: [0.42, BENCH, 0.4] }], ["block", { at: [0, 0.55, -0.2], size: [0.42, 0.85, 0.08] }],
      ["pad", { at: { of: "elbowL", add: [0, 0, 0.05] }, size: [0.07, 0.24, 0.1] }], ["pad", { at: { of: "elbowR", add: [0, 0, 0.05] }, size: [0.07, 0.24, 0.1] }]],
    a: { ...seated({ feetZ: 0.45 }), arms: { flex: 10, abduct: 85, bend: 88, twist: 90 } },
    b: { ...seated({ feetZ: 0.45 }), arms: { flex: 10, abduct: 85, across: 75, bend: 88, twist: 90 } },
  },
  {
    id: "cable_crossover", view: 20,
    props: [["cable", { at: [0.9, 0, 0.05], height: 2.05, to: "handL", handle: "d" }], ["cable", { at: [-0.9, 0, 0.05], height: 2.05, to: "handR", handle: "d" }]],
    a: { ...stand({ lean: 14 }), legL: { to: [0.12, 0.07, 0.3] }, legR: { to: [-0.12, 0.07, -0.25] }, arms: { at: [0.7, 0.5, 0.12], pole: [0, -1, -0.5] } },
    b: { ...stand({ lean: 14 }), legL: { to: [0.12, 0.07, 0.3] }, legR: { to: [-0.12, 0.07, -0.25] }, arms: { at: [0.08, 0.05, 0.48], pole: [1, -1, 0] } },
  },
  {
    id: "cable_fly_crossover_mid", view: 20,
    props: [["cable", { at: [0.9, 0, 0.05], height: 1.35, to: "handL", handle: "d" }], ["cable", { at: [-0.9, 0, 0.05], height: 1.35, to: "handR", handle: "d" }]],
    a: { ...stand({ lean: 10 }), legL: { to: [0.12, 0.07, 0.3] }, legR: { to: [-0.12, 0.07, -0.25] }, arms: flyOpen() },
    b: { ...stand({ lean: 10 }), legL: { to: [0.12, 0.07, 0.3] }, legR: { to: [-0.12, 0.07, -0.25] }, arms: flyClosed(0.06) },
  },
  {
    id: "single_arm_cable_fly", view: 25,
    props: [["cable", { at: [0.9, 0, 0.05], height: 1.35, to: "handL", handle: "d" }]],
    a: oneArm(stand({ lean: 6 }), flyOpen(), { at: [-0.2, -0.04, 0.03], pole: [-1, 0, -0.4] }),
    b: oneArm(stand({ lean: 6 }), { at: [-0.05, 0.32, 0.56], pole: [1, -1, 0] }, { at: [-0.2, -0.04, 0.03], pole: [-1, 0, -0.4] }),
  },

  // ---- More push-ups and dips ----
  { id: "push_up", view: 80, ...pushUp() },
  { id: "wide_push_up", view: 65, ...pushUp({ width: 0.42 }) },
  { id: "weighted_push_up", view: 80, props: [["plate", { at: { of: "lumbar", add: [0, 0.22, -0.14], frame: "chest" }, facing: "forward" }]], ...pushUp() },
  { id: "band_push_up", view: 70, props: [["band", { from: "handL", to: "shoulderL" }], ["band", { from: "handR", to: "shoulderR" }], ["band", { from: "shoulderL", to: "shoulderR" }]], ...pushUp() },
  { id: "chest_dip", view: 70, floor: false, props: dipBars, ...dip(24) },
  { id: "weighted_chest_dip", view: 70, floor: false, props: [...dipBars, ["dipBelt", {}]], ...dip(24) },
  { id: "assisted_chest_dip", view: 70, props: [...dipBars, ["pad", { at: { of: "kneeL", add: [-0.1, -0.06, -0.02] }, size: [0.4, 0.05, 0.25] }]], ...dip(24) },
  { id: "triceps_dip", view: 70, floor: false, props: dipBars, ...dip(4) },
  { id: "weighted_triceps_dip", view: 70, floor: false, props: [...dipBars, ["dipBelt", {}]], ...dip(4) },
  { id: "assisted_triceps_dip", view: 70, props: [...dipBars, ["pad", { at: { of: "kneeL", add: [-0.1, -0.06, -0.02] }, size: [0.4, 0.05, 0.25] }]], ...dip(4) },
  { id: "bench_dip", view: 70, props: [["bench", { at: [0, 0, -0.55], yaw: 90 }]], ...benchDip() },
  { id: "weighted_bench_dip", view: 70, props: [["bench", { at: [0, 0, -0.55], yaw: 90 }], ["plate", { at: { of: "pelvis", add: [0, 0.1, 0.2], frame: "pelvis" }, facing: "forward" }]], ...benchDip() },

  // ---- More overhead presses ----
  { id: "overhead_press", view: 50, props: [["barbell", {}]], a: { ...stand({}), arms: atShoulders(0.27) }, b: { ...stand({}), arms: overhead(0.22) } },
  { id: "push_press", view: 50, props: [["barbell", {}]], a: { ...stand({ knees: 0.1 }), arms: atShoulders(0.27) }, b: { ...stand({}), arms: overhead(0.22) } },
  { id: "seated_barbell_press", view: 50, props: [...uprightBench, ["barbell", {}]], a: { ...uprightSeat, arms: atShoulders(0.27) }, b: { ...uprightSeat, arms: overhead(0.22) } },
  { id: "smith_machine_shoulder_press", view: 40, props: [...uprightBench, ["smith", {}]], a: { ...uprightSeat, arms: atShoulders(0.27) }, b: { ...uprightSeat, arms: overhead(0.22) } },
  { id: "dumbbell_shoulder_press", view: 40, props: [...uprightBench, ...dumbbells()], a: { ...uprightSeat, arms: atShoulders(0.32) }, b: { ...uprightSeat, arms: overhead(0.2) } },
  { id: "standing_dumbbell_press", view: 40, props: dumbbells(), a: { ...stand({}), arms: atShoulders(0.32) }, b: { ...stand({}), arms: overhead(0.2) } },
  {
    id: "machine_shoulder_press", view: 40,
    props: [["block", { at: [0, 0, 0.02], size: [0.42, BENCH, 0.4] }], ["block", { at: [0, 0.55, -0.2], size: [0.42, 0.85, 0.08] }], ["grip", { hand: "L" }], ["grip", { hand: "R" }]],
    a: { ...seated({ feetZ: 0.45 }), arms: atShoulders(0.3) }, b: { ...seated({ feetZ: 0.45 }), arms: overhead(0.22) },
  },
  { id: "arnold_press", view: 40, props: [...uprightBench, ...dumbbells("neutral")], a: { ...uprightSeat, arms: { at: [0.12, 0.42, 0.2], pole: [0.3, -1, 0] } }, b: { ...uprightSeat, arms: overhead(0.2) } },

  // ---- More raises ----
  { id: "dumbbell_lateral_raise", view: 15, props: dumbbells("neutral"), ...raise(lateralA, lateralB) },
  { id: "dumbbell_front_raise", view: 60, props: dumbbells(), ...raise(frontA, frontB) },
];

/** On parallel bars with the arms straight (a), lowered until the elbows are bent (b). lean tips the body forward. */
function dip(lean) {
  const legs = { flex: -8, bend: 75, flat: false, point: 30 };
  const arms = { to: [0.27, 1.2, 0.02], pole: [0.2, 0, -1] };
  return {
    a: { pelvis: { at: [0, 1.31, -0.04 - lean * 0.004], turn: [lean * 0.6, 0, 0] }, spine: [lean * 0.4, 0, 0], legs, arms },
    b: { pelvis: { at: [0, 0.97, -0.08 - lean * 0.006], turn: [lean, 0, 0] }, spine: [lean * 0.5, 0, 0], head: [-lean * 0.4, 0, 0], legs, arms },
  };
}

/** Hands on a bench behind, legs out in front, lowering the hips. */
function benchDip() {
  const legs = { to: [0.12, 0.07, 0.62], pole: [0.2, 1, 0.3] };
  const arms = { to: [0.2, BENCH + 0.02, -0.42], pole: [0.2, 0, -1] };
  return {
    a: { pelvis: { at: [0, 0.6, -0.26], turn: [-4, 0, 0] }, legs, arms },
    b: { pelvis: { at: [0, 0.3, -0.24], turn: [10, 0, 0] }, legs, arms, head: [-5, 0, 0] },
  };
}

