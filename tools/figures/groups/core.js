// Planks, crunches, leg raises, twists, anti-rotation work, side bends and carries.

import { STAND, BENCH, feet, stand, seated } from "./poses.js";

// ---- Planks ----

const plank = (lift = 0) => ({
  pelvis: { at: [0, 0.27 + lift, 0], turn: [80, 0, 0] },
  head: [-10, 0, 0],
  legs: { to: [0.08, 0.07, -0.9], pole: [0, -1, 0], flat: false, point: -60 },
  arms: { to: [0.12, 0.05, 0.7], pole: [0, -1, -0.2] },
});

/** A side plank on the right forearm, lying along x with the head toward -x. */
const copenhagen = (lift = 0) => ({
  pelvis: { at: [0, 0.5 + lift, 0], turn: [0, 0, -90] },
  head: [0, 0, 0],
  armR: { to: [-0.46, 0.05, 0.27], pole: [0, -1, 0] },
  armL: { flex: 2, abduct: 4, bend: 6 },
  legL: { to: [0.92, 0.55, 0], pole: [0, 0, 1], flat: false, point: 0 },
  legR: { to: [0.82, 0.3, 0.05], pole: [0, 0, 1], flat: false, point: 0 },
});

// ---- Push-up position, for mountain climbers ----

const top = { pelvis: { at: [0, 0.48, 0.84], turn: [64, 0, 0] }, head: [-8, 0, 0], arms: { to: [0.25, 0.04, 1.25], pole: [1, 0.3, 0] } };
const climber = (front, back) => ({
  ...top,
  [front]: { to: [front === "legL" ? 0.1 : -0.1, 0.22, 0.72], pole: [0, -1, 0.4], flat: false, point: -30 },
  [back]: { to: [back === "legL" ? 0.1 : -0.1, 0.07, 0], pole: [0, -1, 0], flat: false, point: -60 },
});

// ---- Hanging and leg raises ----

const hangArms = { to: [0.24, 2.25, 0], pole: [1, 0, 0] };
const hanging = (legs) => ({ pelvis: { at: [0, 1.17, 0] }, arms: hangArms, legs: { flat: false, point: 25, ...legs } });

const captain = (legs) => ({
  pelvis: { at: [0, 1.05, 0] },
  arms: { to: [0.24, 1.22, 0.27], pole: [0, -1, -0.2] },
  legs: { flat: false, point: 20, ...legs },
});
const captainChair = [
  ["block", { at: [0, 0.75, -0.17], size: [0.4, 0.75, 0.08] }],
  ["block", { at: [0.24, 1.08, 0.12], size: [0.12, 0.06, 0.38] }], ["block", { at: [-0.24, 1.08, 0.12], size: [0.12, 0.06, 0.38] }],
  ["post", { from: [0.3, 0, -0.2], to: [0.3, 1.2, -0.2] }], ["post", { from: [-0.3, 0, -0.2], to: [-0.3, 1.2, -0.2] }],
];

// ---- Crunches and sit-ups ----

const declineBench = [["bench", { at: [0, 0, 0], angle: -20, seat: 0.4 }], ["block", { at: [0, 0.22, 0.72], size: [0.4, 0.1, 0.1] }]];
const declineLegs = { to: [0.12, 0.3, 0.72], pole: [0.2, 1, 0.3], flat: false };
const crossed = { armL: { at: [-0.08, 0.3, 0.16], pole: [0.3, -1, 0] }, armR: { at: [0.08, 0.28, 0.17], pole: [-0.3, -1, 0] } };
const holdingPlate = { arms: { at: [0.07, 0.3, 0.17], pole: [1, -1, 0] } };

// ---- Twists ----

const vSit = (twist, arms) => ({
  pelvis: { at: [0, 0.13, 0], turn: [-38, 0, 0] },
  spine: [8, twist, 0],
  head: [5, 0, 0],
  legs: { to: [0.1, 0.26, 0.55], pole: [0.2, 1, 0.3], flat: false },
  ...arms,
});
const twistHands = { arms: { at: [0.04, 0.25, 0.36], pole: [0.5, -1, 0] } };

// ---- Woodchops and anti-rotation ----

const chopStance = (turn, low) => ({
  pelvis: { at: [0, STAND - (low ? 0.12 : 0.02), low ? -0.04 : 0], turn: [low ? 15 : 0, turn * 0.4, 0] },
  spine: [0, turn * 0.6, 0],
  legs: { to: [0.2, 0.07, 0.02], pole: [0.4, 0, 1] },
});

const floorBack = { pelvis: { at: [0, 0.12, 0.3], turn: [-90, 0, 0] }, legs: { to: [0.16, 0.07, 0.72], pole: [0.2, 1, 0.3] }, head: [12, 0, 0] };

export const CORE = [
  { id: "plank", view: 85, a: plank(), b: plank(0.025) },
  { id: "weighted_plank", view: 80, props: [["plate", { at: { of: "lumbar", add: [0, 0.12, -0.14], frame: "chest" }, facing: "forward" }]], a: plank(), b: plank(0.025) },
  { id: "copenhagen_plank", view: 20, elevation: 15, props: [["block", { at: [0.95, 0, 0], size: [0.4, 0.45, 0.35] }]], a: copenhagen(), b: copenhagen(0.04) },
  { id: "mountain_climber", view: 85, a: climber("legL", "legR"), b: climber("legR", "legL") },
  {
    id: "ab_wheel_rollout", view: 85, props: [["abWheel", {}]],
    a: { pelvis: { at: [0, 0.56, 0.02], turn: [32, 0, 0] }, head: [-15, 0, 0], legs: { to: [0.12, 0.08, -0.42], pole: [0, -0.3, 1], flat: false, point: 70 }, arms: { to: [0.08, 0.13, 0.42], pole: [0, -1, 0] } },
    b: { pelvis: { at: [0, 0.32, 0.28], turn: [78, 0, 0] }, head: [-10, 0, 0], legs: { to: [0.12, 0.08, -0.42], pole: [0, -0.3, 1], flat: false, point: 70 }, arms: { to: [0.08, 0.13, 1.2], pole: [0, -1, 0] } },
  },

  { id: "hanging_knee_raise", view: 70, floor: false, props: [["pullUpBar", { height: 2.25 }]], a: hanging({ flex: 2, abduct: 3, bend: 4 }), b: { ...hanging({ flex: 100, abduct: 3, bend: 105 }), pelvis: { at: [0, 1.2, 0.04], turn: [-15, 0, 0] } } },
  {
    id: "weighted_hanging_leg_raise", view: 70, floor: false, props: [["pullUpBar", { height: 2.25 }], ["dumbbell", { at: { of: "feet", add: [0, 0, 0] } }]],
    a: hanging({ flex: 2, abduct: 1, bend: 4 }), b: { ...hanging({ flex: 92, abduct: 1, bend: 4 }), pelvis: { at: [0, 1.2, 0.04], turn: [-18, 0, 0] } },
  },
  { id: "captains_chair_leg_raise", view: 65, props: captainChair, a: captain({ flex: 2, abduct: 3, bend: 4 }), b: captain({ flex: 95, abduct: 3, bend: 90 }) },

  {
    id: "decline_crunch", view: 80, props: declineBench,
    a: { pelvis: { at: [0, BENCH + 0.12, 0.3], turn: [-110, 0, 0] }, head: [10, 0, 0], legs: declineLegs, ...crossed },
    b: { pelvis: { at: [0, BENCH + 0.12, 0.3], turn: [-62, 0, 0] }, spine: [22, 0, 0], head: [20, 0, 0], legs: declineLegs, ...crossed },
  },
  {
    id: "weighted_decline_crunch", view: 80, props: [...declineBench, ["plate", { at: "hands", facing: "forward" }]],
    a: { pelvis: { at: [0, BENCH + 0.12, 0.3], turn: [-110, 0, 0] }, head: [10, 0, 0], legs: declineLegs, ...holdingPlate },
    b: { pelvis: { at: [0, BENCH + 0.12, 0.3], turn: [-62, 0, 0] }, spine: [22, 0, 0], head: [20, 0, 0], legs: declineLegs, ...holdingPlate },
  },
  {
    id: "machine_crunch", view: 75,
    props: [["block", { at: [0, 0, -0.02], size: [0.42, BENCH + 0.05, 0.42] }], ["post", { from: [0, 0, -0.45], to: [0, 1.5, -0.45] }], ["grip", { hand: "L" }], ["grip", { hand: "R" }]],
    a: { ...seated({ height: BENCH + 0.05, feetZ: 0.45 }), arms: { at: [0.18, 0.45, 0.12], pole: [0.3, -1, 0.2] } },
    b: { ...seated({ height: BENCH + 0.05, lean: 18, feetZ: 0.45 }), spine: [26, 0, 0], head: [10, 0, 0], arms: { at: [0.18, 0.45, 0.12], pole: [0.3, -1, 0.2] } },
  },
  {
    id: "v_up", view: 85,
    a: { pelvis: { at: [0, 0.12, 0], turn: [-88, 0, 0] }, head: [5, 0, 0], legs: { flex: 2, abduct: 3, bend: 2, flat: false, point: 20 }, arms: { flex: 175, abduct: 8, bend: 5 } },
    b: { pelvis: { at: [0, 0.1, 0], turn: [-40, 0, 0] }, spine: [12, 0, 0], legs: { flex: 92, abduct: 3, bend: 2, flat: false, point: 20 }, arms: { flex: 75, abduct: 8, bend: 5 } },
  },

  { id: "russian_twist", view: 20, elevation: 20, a: vSit(38, twistHands), b: vSit(-38, twistHands) },
  { id: "weighted_russian_twist", view: 20, elevation: 20, props: [["plate", { at: "hands", facing: "forward" }]], a: vSit(38, twistHands), b: vSit(-38, twistHands) },
  {
    id: "landmine_twist", view: 60, props: [["landmine", { pivot: [0, 0.05, 1.45] }]],
    a: { pelvis: { at: [0, STAND, 0], turn: [0, 15, 0] }, spine: [0, 25, 0], legs: feet(0.18), arms: { at: [0.04, 0.6, 0.45], pole: [1, -1, 0] } },
    b: { pelvis: { at: [0, STAND, 0], turn: [0, -15, 0] }, spine: [0, -25, 0], legs: feet(0.18), arms: { at: [0.04, 0.6, 0.45], pole: [1, -1, 0] } },
  },
  {
    id: "cable_woodchop", view: 15, props: [["cable", { at: [0.9, 0, 0.15], height: 0.15, to: "hands", handle: "d" }]],
    a: { ...chopStance(35, true), arms: { at: [0.05, 0.0, 0.5], pole: [0, -1, 0] } },
    b: { ...chopStance(-35, false), arms: { at: [0.05, 0.62, 0.5], pole: [0, -1, 0] } },
  },
  {
    id: "high_to_low_cable_woodchop", view: 15, props: [["cable", { at: [0.9, 0, 0.15], height: 2.0, to: "hands", handle: "d" }]],
    a: { ...chopStance(35, false), arms: { at: [0.05, 0.62, 0.5], pole: [0, -1, 0] } },
    b: { ...chopStance(-35, true), arms: { at: [0.05, 0.0, 0.5], pole: [0, -1, 0] } },
  },
  {
    id: "pallof_press", view: -45, props: [["cable", { at: [1.0, 0, 0.1], height: 1.25, to: "hands", handle: "d" }]],
    a: { ...stand({ knees: 0.04 }), legs: feet(0.18), arms: { at: [0.04, 0.26, 0.2], pole: [0.4, -1, 0] } },
    b: { ...stand({ knees: 0.04 }), legs: feet(0.18), arms: { at: [0.04, 0.3, 0.6], pole: [0.4, -1, 0] } },
  },
  {
    id: "band_pallof_press", view: -45, props: [["post", { from: [1.0, 0, 0.1], to: [1.0, 1.4, 0.1], width: 0.1 }], ["band", { from: [0.97, 1.25, 0.1], to: "hands" }]],
    a: { ...stand({ knees: 0.04 }), legs: feet(0.18), arms: { at: [0.04, 0.26, 0.2], pole: [0.4, -1, 0] } },
    b: { ...stand({ knees: 0.04 }), legs: feet(0.18), arms: { at: [0.04, 0.3, 0.6], pole: [0.4, -1, 0] } },
  },
  {
    id: "dumbbell_side_bend", view: 5, props: [["dumbbell", { hand: "L", grip: "neutral" }]],
    a: { pelvis: { at: [0, STAND, 0] }, legs: feet(0.15), spine: [0, 0, 22], armL: { flex: 0, abduct: 4, bend: 3 }, armR: { at: [-0.2, -0.04, 0.03], pole: [-1, 0, -0.4] } },
    b: { pelvis: { at: [0, STAND, 0] }, legs: feet(0.15), spine: [0, 0, -14], armL: { flex: 0, abduct: 4, bend: 3 }, armR: { at: [-0.2, -0.04, 0.03], pole: [-1, 0, -0.4] } },
  },
  {
    id: "cable_side_bend", view: 5, props: [["cable", { at: [0.55, 0, 0.05], height: 0.12, to: "handL", handle: "d" }]],
    a: { pelvis: { at: [0, STAND, 0] }, legs: feet(0.15), spine: [0, 0, 20], armL: { flex: 0, abduct: 4, bend: 3 }, armR: { at: [-0.2, -0.04, 0.03], pole: [-1, 0, -0.4] } },
    b: { pelvis: { at: [0, STAND, 0] }, legs: feet(0.15), spine: [0, 0, -14], armL: { flex: 0, abduct: 4, bend: 3 }, armR: { at: [-0.2, -0.04, 0.03], pole: [-1, 0, -0.4] } },
  },
  {
    id: "farmers_carry", view: 75, props: [["dumbbell", { hand: "L", grip: "neutral" }], ["dumbbell", { hand: "R", grip: "neutral" }]],
    a: { pelvis: { at: [0, STAND - 0.02, 0] }, legL: { to: [0.1, 0.07, 0.27], pole: [0, 0, 1] }, legR: { to: [-0.1, 0.1, -0.24], pole: [0, 0, 1], flat: false, point: 30 }, arms: { flex: -4, abduct: 10, bend: 3 } },
    b: { pelvis: { at: [0, STAND - 0.02, 0] }, legL: { to: [0.1, 0.1, -0.24], pole: [0, 0, 1], flat: false, point: 30 }, legR: { to: [-0.1, 0.07, 0.27], pole: [0, 0, 1] }, arms: { flex: 4, abduct: 10, bend: 3 } },
  },
  // ---- Classic crunches, leg raises and side planks ----
  { id: "crunch", view: 80, a: { ...floorBack, ...crossed }, b: { ...floorBack, spine: [38, 0, 0], head: [25, 0, 0], ...crossed } },
  { id: "weighted_crunch", view: 80, props: [["plate", { at: "hands", facing: "forward" }]], a: { ...floorBack, ...holdingPlate }, b: { ...floorBack, spine: [38, 0, 0], head: [25, 0, 0], ...holdingPlate } },
  {
    id: "cable_crunch", view: 80, props: [["cable", { at: [0, 0, 0.55], height: 2.0, to: "hands", handle: "rope", tower: false }], ["post", { from: [0, 0, 0.75], to: [0, 2.1, 0.75] }], ["post", { from: [0, 2.1, 0.75], to: [0, 2.1, 0.55] }]],
    a: { pelvis: { at: [0, 0.6, 0], turn: [15, 0, 0] }, legs: { to: [0.12, 0.08, -0.42], pole: [0.1, -0.3, 1], flat: false, point: 70 }, arms: { at: [0.08, 0.52, 0.12], pole: [1, -0.3, 0.3] } },
    b: { pelvis: { at: [0, 0.58, 0.02], turn: [30, 0, 0] }, spine: [45, 0, 0], head: [-10, 0, 0], legs: { to: [0.12, 0.08, -0.42], pole: [0.1, -0.3, 1], flat: false, point: 70 }, arms: { at: [0.08, 0.52, 0.12], pole: [1, -0.3, 0.3] } },
  },
  { id: "bicycle_crunch", view: 70, elevation: 30, a: bicycle(1), b: bicycle(-1) },
  {
    id: "lying_leg_raise", view: 85,
    a: { pelvis: { at: [0, 0.12, 0.3], turn: [-90, 0, 0] }, head: [8, 0, 0], legs: { flex: 8, abduct: 3, bend: 4, flat: false, point: 20 }, arms: { at: [0.24, -0.22, 0.04], pole: [1, 0, 0] } },
    b: { pelvis: { at: [0, 0.12, 0.3], turn: [-90, 0, 0] }, head: [8, 0, 0], legs: { flex: 88, abduct: 3, bend: 4, flat: false, point: 20 }, arms: { at: [0.24, -0.22, 0.04], pole: [1, 0, 0] } },
  },
  { id: "side_plank", view: 10, elevation: 12, a: sidePlank(), b: sidePlank(0.035) },
];


/** On the back on the floor, knees bent and feet flat. */
function bicycle(side) {
  const tucked = { flex: 95, abduct: 4, bend: 95, flat: false, point: 10 };
  const out = { flex: 30, abduct: 4, bend: 5, flat: false, point: 20 };
  return {
    pelvis: { at: [0, 0.12, 0.3], turn: [-90, 0, 0] },
    spine: [32, 22 * side, 0],
    head: [15, 0, 0],
    legL: side > 0 ? tucked : out,
    legR: side > 0 ? out : tucked,
    arms: { at: [0.13, 0.5, -0.04], pole: [1, 0.3, 0] },
  };
}

/** A side plank on the right forearm, lying along x with the head toward -x and the feet on the floor. */
function sidePlank(lift = 0) {
  return {
    pelvis: { at: [0, 0.27 + lift, 0], turn: [0, 0, -90] },
    armR: { to: [-0.46, 0.05, 0.12], pole: [0, -1, 0] },
    armL: { at: [0.2, -0.02, 0.04], pole: [1, 0, 0] },
    legL: { to: [0.93, 0.15, 0], pole: [0, 0, 1], flat: false, point: 0 },
    legR: { to: [0.92, 0.07, 0.07], pole: [0, 0, 1], flat: false, point: 0 },
  };
}
