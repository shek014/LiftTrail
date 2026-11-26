// Rows, pulldowns, rear-delt work, upright rows and shrugs.

import { STAND, BENCH, feet, stand, seated, kneeling, hang, hold } from "./poses.js";

// ---- Rows ----

/** Bent over with a bar or two hands on one handle. lean is how far forward, grip the hands' width. */
function bentRow({ lean = 62, grip = 0.25, fromY, toAt, knees = 0.04 }) {
  const base = stand({ lean, knees, width: 0.14 });
  return {
    a: { ...base, arms: { to: [grip, fromY ?? 0.56, 0.3], pole: [0.2, 0, -1] } },
    b: { ...base, arms: { to: [grip, toAt?.[0] ?? 0.9, toAt?.[1] ?? 0.16], pole: [0.3, 0.6, -1] } },
  };
}

/** One knee and one hand on a bench, rowing with the left hand. */
function benchRow() {
  const body = {
    pelvis: { at: [-0.03, 0.93, -0.08], turn: [78, 0, 0] },
    head: [-35, 0, 0],
    legL: { to: [0.24, 0.07, 0.12], pole: [0.2, 0, 1] },
    legR: { to: [-0.13, BENCH + 0.07, -0.5], pole: [0, -1, 0.3], flat: false, point: 60 },
    armR: { to: [-0.2, BENCH + 0.04, 0.42], pole: [0, 0, -1] },
  };
  return {
    a: { ...body, armL: { to: [0.2, 0.42, 0.42], pole: [0.3, 0, -1] } },
    b: { ...body, armL: { to: [0.21, 0.86, 0.08], pole: [0.4, 0.8, -1] } },
    props: [["bench", { at: [-0.18, 0, -0.1] }]],
  };
}

/** Standing, pulling a handle from in front toward the ribs. hands: "both" or "L". */
function standingRow({ height = 1.05, hands = "both" }) {
  const base = stand({ lean: 8, knees: 0.05, width: 0.14 });
  const reach = { to: [0.12, height, 0.6], pole: [0.6, -0.4, -1] };
  const pulled = { to: [0.2, height - 0.03, 0.12], pole: [0.4, 0, -1] };
  if (hands === "both") return { a: { ...base, arms: reach }, b: { ...base, arms: pulled } };
  const rest = { at: [-0.22, -0.2, 0.05], pole: [-0.3, 0, -1] };
  return { a: { ...base, armL: { ...reach, to: [0.18, height, 0.62] }, armR: rest }, b: { ...base, armL: pulled, armR: rest } };
}

const barbellRow = bentRow({});
const pendlay = bentRow({ lean: 84, fromY: 0.26, toAt: [0.62, 0.12], knees: 0.08 });
const underhand = bentRow({ lean: 45, grip: 0.2, fromY: 0.66, toAt: [0.95, 0.12] });
const tBar = bentRow({ lean: 55, grip: 0.05, fromY: 0.5, toAt: [0.84, 0.18], knees: 0.08 });
const benchRowPose = benchRow();

/** Lying face down on an incline bench. */
function chestSupported(armsA, armsB) {
  const body = {
    pelvis: { at: [0, 0.78, -0.32], turn: [55, 0, 0] },
    head: [-25, 0, 0],
    legs: { to: [0.17, 0.07, -0.55], pole: [0.2, 0, 1] },
  };
  return { a: { ...body, arms: armsA }, b: { ...body, arms: armsB } };
}
// An incline bench under the chest of a figure lying face down at 55 degrees (see chestSupported).
const proneBench = [
  ["block", { at: [0, 0, -0.28], size: [0.3, 0.5, 0.3], color: 0xc8c8c8 }],
  ["block", { at: [0, 0.71, -0.06], size: [0.3, 0.07, 0.85], turn: -35 }],
];

/** Lying under a bar at hip height, pulling the chest up to it. */
function invertedRow() {
  const legs = { to: [0.11, 0.07, 1.38], pole: [0, 1, 0], flat: false };
  const arms = { to: [0.3, 0.95, 0.02], pole: [1, -1, 0] };
  return {
    a: { pelvis: { at: [0, 0.27, 0.48], turn: [-76, 0, 0] }, head: [15, 0, 0], legs, arms },
    b: { pelvis: { at: [0, 0.52, 0.47], turn: [-58, 0, 0] }, head: [10, 0, 0], legs, arms },
  };
}
const inverted = invertedRow();

// ---- Pulldowns and hangs ----

const pulldownSeat = [["block", { at: [0, 0, 0], size: [0.4, BENCH, 0.4] }], ["block", { at: [0, 0.62, 0.22], size: [0.42, 0.08, 0.1], color: 0x7c7c7c }]];

function pulldown({ grip = 0.36, single = false, lean = -12 }) {
  const base = seated({ lean, feetZ: 0.42 });
  const up = { to: [grip, 2.05, 0.1], pole: [1, 0, 0] };
  const down = { to: [grip * 0.75, 1.32, 0.12], pole: [1, -0.6, -0.3] };
  if (!single) return { a: { ...base, arms: up }, b: { ...base, arms: down } };
  const rest = { at: [-0.22, -0.05, 0.25], pole: [-0.3, 0, -1] };
  return { a: { ...base, armL: { ...up, to: [0.15, 2.05, 0.1] }, armR: rest }, b: { ...base, armL: { ...down, to: [0.2, 1.3, 0.1] }, armR: rest } };
}

function deadHang(extra = {}) {
  const arms = { to: [0.32, 2.25, 0], pole: [1, 0, 0] };
  const legs = { flex: 3, bend: 10, flat: false, point: 25 };
  const [a, b] = hold({ pelvis: { at: [0, 1.17, 0] }, arms, legs, ...extra }, { pelvis: { at: [0, 1.2, 0] }, shrug: -0.02 });
  return { a, b };
}

// ---- Rear delts ----

function reverseFly({ base, from = [0.12, 1.3, 0.55], to = [0.75, 1.33, 0.05], poleA = [1, 0, 0], poleB = [0, 0.3, -1] }) {
  return {
    a: { ...base, arms: { to: from, pole: poleA } },
    b: { ...base, arms: { to, pole: poleB } },
  };
}

// ---- Upright rows and shrugs ----

function uprightRow({ width = 0.1 } = {}) {
  const base = stand({});
  return {
    a: { ...base, arms: { at: [width, -0.25, 0.14], pole: [1, 0, -0.3] } },
    b: { ...base, arms: { at: [width, 0.25, 0.16], pole: [1, 0.6, -0.3] } },
  };
}

function shrug(width = 0.24) {
  const base = stand({});
  return {
    a: { ...base, arms: hang(width) },
    b: { ...base, arms: hang(width), shrug: 0.06 },
  };
}

const lowCable = (x, z, to, handle = "d", height = 0.12) => ["cable", { at: [x, 0, z], height, to, handle }];

export const PULLS = [
  { id: "pendlay_row", view: 78, props: [["barbell", {}]], ...pendlay },
  { id: "underhand_barbell_row", view: 78, props: [["barbell", {}]], ...underhand },
  { id: "smith_machine_row", view: 60, props: [["smith", {}]], ...barbellRow },
  { id: "landmine_row", view: 70, props: [["landmine", { pivot: [0, 0.05, -1.25] }]], ...tBar },
  {
    id: "meadows_row", view: 30,
    props: [["landmine", { pivot: [1.5, 0.05, 0.42], hand: "handL" }]],
    a: { ...benchRowPose.a, armR: { to: [-0.17, 0.62, 0.3], pole: [0, 0, -1] }, armL: { to: [0.2, 0.42, 0.42], pole: [0.3, 0, -1] }, legR: { to: [-0.16, 0.07, 0.4], pole: [0, 0, 1] } },
    b: { ...benchRowPose.b, armR: { to: [-0.17, 0.62, 0.3], pole: [0, 0, -1] }, legR: { to: [-0.16, 0.07, 0.4], pole: [0, 0, 1] } },
  },
  { id: "dumbbell_row", view: 35, props: [...benchRowPose.props, ["dumbbell", { hand: "L", grip: "neutral" }]], a: benchRowPose.a, b: benchRowPose.b },
  { id: "kettlebell_row", view: 35, props: [...benchRowPose.props, ["kettlebell", { hand: "L" }]], a: benchRowPose.a, b: benchRowPose.b },
  {
    id: "chest_supported_dumbbell_row", view: 70,
    props: [...proneBench, ["dumbbell", { hand: "L", grip: "neutral" }], ["dumbbell", { hand: "R", grip: "neutral" }]],
    ...chestSupported({ to: [0.2, 0.45, 0.28], pole: [0.3, 0, -1] }, { to: [0.21, 0.78, 0.02], pole: [0.3, 1, -1] }),
  },
  {
    id: "chest_supported_machine_row", view: 70,
    props: [["block", { at: [0, 0, -0.05], size: [0.4, BENCH + 0.08, 0.4] }], ["block", { at: [0, 0.68, 0.32], size: [0.36, 0.34, 0.1], turn: 20 }],
      ["post", { from: [0.3, 0, 0.75], to: [0.3, 1.05, 0.75] }], ["post", { from: [-0.3, 0, 0.75], to: [-0.3, 1.05, 0.75] }],
      ["grip", { hand: "L" }], ["grip", { hand: "R" }]],
    a: { ...seated({ height: BENCH + 0.08, lean: 22, feetZ: 0.45 }), arms: { to: [0.2, 1.02, 0.8], pole: [0.4, -0.5, -1] } },
    b: { ...seated({ height: BENCH + 0.08, lean: 22, feetZ: 0.45 }), arms: { to: [0.22, 1.0, 0.3], pole: [0.4, 0, -1] } },
  },
  { id: "single_arm_cable_row", view: 70, props: [["cable", { at: [0.18, 0, 1.4], height: 1.05, to: "handL", handle: "d" }]], ...standingRow({ hands: "L" }) },
  {
    id: "band_row", view: 75,
    props: [["band", { from: "ankleL", to: "handL" }], ["band", { from: "ankleR", to: "handR" }]],
    a: { pelvis: { at: [0, 0.13, 0], turn: [-6, 0, 0] }, legs: { flex: 88, abduct: 5, bend: 4, flat: false, point: -10 }, arms: { to: [0.15, 0.45, 0.68], pole: [0.3, -0.3, -1] } },
    b: { pelvis: { at: [0, 0.13, 0], turn: [-10, 0, 0] }, legs: { flex: 88, abduct: 5, bend: 4, flat: false, point: -10 }, arms: { to: [0.21, 0.5, 0.12], pole: [0.3, 0, -1] } },
  },
  { id: "inverted_row", view: 55, elevation: 15, props: [["pullUpBar", { height: 0.95, width: 1.4 }]], ...inverted },
  { id: "weighted_inverted_row", view: 55, elevation: 15, props: [["pullUpBar", { height: 0.95, width: 1.4 }], ["plate", { at: { of: "lumbar", add: [0, 0.2, 0.135], frame: "chest" }, facing: "forward" }]], ...inverted },

  { id: "machine_lat_pulldown", view: 40, props: [...pulldownSeat, ["post", { from: [0, 0, -0.35], to: [0, 2.35, -0.35] }], ["post", { from: [0, 2.35, -0.35], to: [0, 2.35, 0.12] }], ["cable", { at: [0, 0, 0.12], height: 2.33, to: "hands", handle: "bar", tower: false }]], ...pulldown({ grip: 0.36 }) },
  { id: "single_arm_lat_pulldown", view: 40, props: [...pulldownSeat, ["cable", { at: [0.15, 0, 0.05], height: 2.3, to: "handL", handle: "d", tower: false }], ["post", { from: [0.15, 0, -0.35], to: [0.15, 2.35, -0.35] }]], ...pulldown({ single: true }) },
  {
    id: "band_lat_pulldown", view: 45,
    props: [["band", { from: [0, 2.3, 0.35], to: "handL" }], ["band", { from: [0, 2.3, 0.35], to: "handR" }], ["pullUpBar", { height: 2.3, z: 0.35 }]],
    a: { ...kneeling({ lean: -5 }), arms: { to: [0.3, 1.78, 0.25], pole: [1, 0, 0] } },
    b: { ...kneeling({ lean: -10 }), arms: { to: [0.3, 1.05, 0.12], pole: [1, -0.6, -0.3] } },
  },
  {
    id: "straight_arm_pulldown_band", view: 75,
    props: [["band", { from: [0, 2.0, 1.05], to: "handL" }], ["band", { from: [0, 2.0, 1.05], to: "handR" }], ["pullUpBar", { height: 2.0, z: 1.05 }]],
    a: { ...stand({ lean: 30, knees: 0.04 }), arms: { to: [0.2, 1.55, 0.75], pole: [0, 1, 0] } },
    b: { ...stand({ lean: 30, knees: 0.04 }), arms: { to: [0.2, 0.82, 0.12], pole: [0, 1, 0] } },
  },
  { id: "dead_hang", view: 60, floor: false, props: [["pullUpBar", { height: 2.25 }]], ...deadHang() },
  { id: "weighted_dead_hang", view: 60, floor: false, props: [["pullUpBar", { height: 2.25 }], ["dipBelt", {}]], ...deadHang() },

  {
    id: "reverse_pec_deck", view: 25,
    props: [["block", { at: [0, 0, -0.05], size: [0.4, BENCH + 0.08, 0.4] }], ["block", { at: [0, 0.7, 0.3], size: [0.36, 0.42, 0.1] }],
      ["grip", { hand: "L" }], ["grip", { hand: "R" }]],
    ...reverseFly({ base: seated({ height: BENCH + 0.08, lean: 6, feetZ: 0.35 }), from: [0.12, 1.12, 0.6], to: [0.7, 1.14, 0.1] }),
  },
  {
    id: "cable_reverse_fly", view: 25,
    props: [["cable", { at: [-0.85, 0, 0.55], height: 1.55, to: "handL", handle: "d" }], ["cable", { at: [0.85, 0, 0.55], height: 1.55, to: "handR", handle: "d" }]],
    a: { ...stand({}), armL: { to: [-0.12, 1.38, 0.55], pole: [1, 0, 0] }, armR: { to: [0.12, 1.33, 0.52], pole: [-1, 0, 0] } },
    b: { ...stand({}), armL: { to: [0.74, 1.38, 0.08], pole: [0, 0.3, -1] }, armR: { to: [-0.74, 1.38, 0.08], pole: [0, 0.3, -1] } },
  },
  {
    id: "incline_reverse_dumbbell_fly", view: 20,
    props: [...proneBench, ["dumbbell", { hand: "L" }], ["dumbbell", { hand: "R" }]],
    ...chestSupported({ to: [0.12, 0.45, 0.3], pole: [1, 0, 0] }, { to: [0.68, 0.84, 0.0], pole: [0, 1, -0.5] }),
  },
  {
    id: "band_face_pull", view: 60,
    props: [["band", { from: [0, 1.7, 1.25], to: "handL" }], ["band", { from: [0, 1.7, 1.25], to: "handR" }], ["post", { from: [0, 0, 1.3], to: [0, 2.0, 1.3], width: 0.1 }]],
    a: { ...stand({ lean: -3 }), legs: feet(0.13), arms: { to: [0.08, 1.52, 0.62], pole: [1, 0, 0] } },
    b: { ...stand({ lean: -3 }), legs: feet(0.13), arms: { to: [0.21, 1.62, 0.08], pole: [1, 0.4, -0.6] } },
  },

  { id: "dumbbell_upright_row", view: 30, props: [["dumbbell", { hand: "L" }], ["dumbbell", { hand: "R" }]], ...uprightRow({ width: 0.12 }) },
  { id: "cable_upright_row", view: 65, props: [lowCable(0, 0.5, "hands", "bar")], ...uprightRow({ width: 0.1 }) },
  { id: "band_upright_row", view: 30, props: [["band", { from: "ankleL", to: "handL" }], ["band", { from: "ankleR", to: "handR" }]], ...uprightRow({ width: 0.1 }) },
  { id: "cable_shrug", view: 65, props: [lowCable(0, 0.4, "hands", "bar")], ...shrug(0.22) },
  { id: "machine_shrug", view: 30, props: [["block", { at: [0, 0, 0], size: [0.8, 0.06, 0.6], color: 0xc8c8c8 }], ["post", { from: [0.42, 0.06, 0.1], to: [0.42, 1.1, 0.1] }], ["post", { from: [-0.42, 0.06, 0.1], to: [-0.42, 1.1, 0.1] }], ["grip", { hand: "L" }], ["grip", { hand: "R" }]], ...shrug(0.26) },
  { id: "trap_bar_shrug", view: 30, props: [["trapBar", {}]], ...shrug(0.3) },
  // ---- Pull-ups and chin-ups ----
  { id: "pull_up", view: 30, floor: false, props: [["pullUpBar", { height: 2.25 }]], ...pullUp() },
  { id: "wide_grip_pull_up", view: 20, floor: false, props: [["pullUpBar", { height: 2.25 }]], ...pullUp({ grip: 0.5 }) },
  { id: "neutral_grip_pull_up", view: 40, floor: false, props: [["pullUpBar", { height: 2.25 }]], ...pullUp({ grip: 0.22, elbows: [0.4, -0.5, -1] }) },
  { id: "weighted_pull_up", view: 30, floor: false, props: [["pullUpBar", { height: 2.25 }], ["dipBelt", {}]], ...pullUp() },
  { id: "assisted_pull_up", view: 60, props: [["pullUpBar", { height: 2.25 }], ["pad", { at: { of: "kneeL", add: [-0.1, -0.06, -0.02] }, size: [0.4, 0.05, 0.25] }]], ...pullUp({ kneeling: true }) },
  { id: "band_assisted_pull_up", view: 40, floor: false, props: [["pullUpBar", { height: 2.25 }], ["band", { from: [0.05, 2.25, 0], to: "kneeL" }], ["band", { from: [-0.05, 2.25, 0], to: "kneeL" }]], ...pullUp({ kneeling: true }) },
  { id: "chin_up", view: 40, floor: false, props: [["pullUpBar", { height: 2.25 }]], ...pullUp({ grip: 0.2, elbows: [0.3, -0.5, -1] }) },
  { id: "weighted_chin_up", view: 40, floor: false, props: [["pullUpBar", { height: 2.25 }], ["dipBelt", {}]], ...pullUp({ grip: 0.2, elbows: [0.3, -0.5, -1] }) },
  { id: "assisted_chin_up", view: 60, props: [["pullUpBar", { height: 2.25 }], ["pad", { at: { of: "kneeL", add: [-0.1, -0.06, -0.02] }, size: [0.4, 0.05, 0.25] }]], ...pullUp({ grip: 0.2, elbows: [0.3, -0.5, -1], kneeling: true }) },

  // ---- Pulldowns ----
  { id: "lat_pulldown", view: 30, props: latMachine(), ...pulldown({ grip: 0.44 }) },
  { id: "close_grip_lat_pulldown", view: 40, props: latMachine("d"), ...pulldown({ grip: 0.12 }) },
  { id: "lat_pulldown_neutral_grip", view: 40, props: latMachine("d"), ...pulldown({ grip: 0.12 }) },
  { id: "lat_pulldown_reverse_grip", view: 40, props: latMachine(), ...pulldown({ grip: 0.22 }) },
  { id: "straight_arm_pulldown", view: 75, props: [["cable", { at: [0, 0, 1.05], height: 2.0, to: "hands", handle: "bar" }]], ...straightArm() },
  { id: "straight_arm_pulldown_rope", view: 75, props: [["cable", { at: [0, 0, 1.05], height: 2.0, to: "hands", handle: "rope" }]], ...straightArm(0.1) },

  // ---- More rows ----
  { id: "t_bar_row", view: 70, props: [["landmine", { pivot: [0, 0.05, -1.25] }]], ...tBar },
  { id: "machine_t_bar_row", view: 70, props: [["landmine", { pivot: [0, 0.05, -1.25] }], ["block", { at: [0, 0, 0.32], size: [0.35, 0.95, 0.12] }]], ...tBar },
  { id: "seated_cable_row", view: 75, props: seatedRowProps("d"), ...seatedRow(0.04) },
  { id: "seated_cable_row_wide_grip", view: 75, props: seatedRowProps("bar"), ...seatedRow(0.3) },
  { id: "seated_cable_row_rope", view: 75, props: seatedRowProps("rope"), ...seatedRow(0.1) },
  {
    id: "reverse_dumbbell_fly", view: 20,
    props: [["dumbbell", { hand: "L" }], ["dumbbell", { hand: "R" }]],
    ...reverseFly({ base: stand({ lean: 70, knees: 0.06, width: 0.14 }), from: [0.12, 0.5, 0.42], to: [0.7, 0.84, 0.1], poleA: [1, 0, 0], poleB: [0, 1, -0.5] }),
  },

  // ---- More upright rows and shrugs ----
  { id: "upright_row", view: 30, props: [["barbell", {}]], ...uprightRow({ width: 0.1 }) },
  { id: "ez_bar_upright_row", view: 30, props: [["barbell", { length: 1.3, plates: 0.18 }]], ...uprightRow({ width: 0.1 }) },
  { id: "smith_machine_upright_row", view: 30, props: [["smith", {}]], ...uprightRow({ width: 0.1 }) },
  { id: "barbell_shrug", view: 30, props: [["barbell", {}]], ...shrug(0.24) },
  { id: "dumbbell_shrug", view: 30, props: [["dumbbell", { hand: "L", grip: "neutral" }], ["dumbbell", { hand: "R", grip: "neutral" }]], ...shrug(0.24) },
  { id: "smith_machine_shrug", view: 30, props: [["smith", {}]], ...shrug(0.24) },
];


/**
 * Hanging from a bar (a) and pulled up until the chin clears it (b). kneeling rests the shins on an
 * assistance pad or a band, with the knees bent behind.
 */
function pullUp({ grip = 0.36, elbows = [1, -0.5, -0.2], kneeling = false } = {}) {
  const legs = kneeling ? { flex: 0, bend: 90, flat: false, point: 30 } : { flex: 6, bend: 30, flat: false, point: 25 };
  return {
    a: { pelvis: { at: [0, 1.17, 0] }, legs, arms: { to: [grip, 2.25, 0], pole: [1, 0, 0] } },
    b: { pelvis: { at: [0, 1.6, -0.02], turn: [-6, 0, 0] }, head: [-8, 0, 0], legs, arms: { to: [grip, 2.25, 0], pole: elbows } },
  };
}

/** A seat, a high cable over it and a knee pad, as on a lat pulldown machine. */
function latMachine(handle = "bar") {
  return [...pulldownSeat, ["post", { from: [0, 0, -0.35], to: [0, 2.35, -0.35] }], ["post", { from: [0, 2.35, -0.35], to: [0, 2.35, 0.12] }],
    ["cable", { at: [0, 0, 0.12], height: 2.33, to: "hands", handle, tower: false }]];
}

/** Arms kept straight, pulling from overhead in front down to the thighs. */
function straightArm(grip = 0.2) {
  const base = stand({ lean: 30, knees: 0.04 });
  return {
    a: { ...base, arms: { to: [grip, 1.55, 0.75], pole: [0, 1, 0] } },
    b: { ...base, arms: { to: [grip, 0.82, 0.12], pole: [0, 1, 0] } },
  };
}

/** Sitting with the feet on a footplate, rowing a low cable handle to the stomach. */
function seatedRow(grip) {
  const legs = { to: [0.13, 0.33, 0.72], pole: [0.3, 1, 0.3], flat: false, point: -10 };
  return {
    a: { pelvis: { at: [0, 0.5, 0] }, legs, arms: { to: [grip, 0.66, 0.66], pole: [1, 0, -0.3] }, spine: [22, 0, 0], head: [-10, 0, 0] },
    b: { pelvis: { at: [0, 0.5, 0] }, legs, arms: { to: [grip + 0.12, 0.72, 0.16], pole: [0.4, 0, -1] }, spine: [-6, 0, 0] },
  };
}
function seatedRowProps(handle) {
  return [["block", { at: [0, 0, -0.05], size: [0.38, 0.4, 0.55] }], ["block", { at: [0, 0, 0.78], size: [0.45, 0.42, 0.06], color: 0x7c7c7c }],
    ["cable", { at: [0, 0, 1.4], height: 0.66, to: "hands", handle }]];
}
