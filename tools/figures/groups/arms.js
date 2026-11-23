// Curls, triceps work and wrist curls.

import { BENCH, stand, onBench, seated } from "./poses.js";

const curlDown = { flex: 3, abduct: 8, bend: 6 };
const curlUp = { flex: 8, abduct: 8, bend: 138 };
const curl = (base = stand({})) => ({ a: { ...base, arms: curlDown }, b: { ...base, arms: curlUp } });
const restR = { at: [-0.22, -0.22, 0.06], pole: [-0.3, 0, -1] };
const oneCurl = (base = stand({}), down = curlDown, up = curlUp) => ({ a: { ...base, armL: down, armR: restR }, b: { ...base, armL: up, armR: restR } });

const dumbbells = (grip = "across") => [["dumbbell", { hand: "L", grip }], ["dumbbell", { hand: "R", grip }]];
const lowCable = (to = "hands", handle = "bar", at = [0, 0, 0.5]) => ["cable", { at, height: 0.12, to, handle }];

/** Sitting at a preacher pad, upper arms resting on it. */
function preacher() {
  const base = seated({ height: BENCH + 0.08, lean: 10, feetZ: 0.4 });
  return {
    props: [["block", { at: [0, 0, 0], size: [0.4, BENCH + 0.08, 0.4] }], ["block", { at: [0, 0.85, 0.15], size: [0.5, 0.08, 0.36], turn: 38 }], ["post", { from: [0, 0, 0.25], to: [0, 0.82, 0.25] }]],
    a: { ...base, arms: { flex: 42, abduct: 10, bend: 12 } },
    b: { ...base, arms: { flex: 42, abduct: 10, bend: 125 } },
  };
}
const preacherPose = preacher();

/** Lying face down on an incline bench, arms hanging straight down. */
function spider() {
  const body = { pelvis: { at: [0, 0.78, -0.32], turn: [55, 0, 0] }, head: [-25, 0, 0], legs: { to: [0.17, 0.07, -0.55], pole: [0.2, 0, 1] } };
  return {
    props: [["block", { at: [0, 0, -0.28], size: [0.3, 0.5, 0.3], color: 0xc8c8c8 }], ["block", { at: [0, 0.71, -0.06], size: [0.3, 0.07, 0.85], turn: -35 }]],
    a: { ...body, arms: { to: [0.2, 0.45, 0.1], pole: [0, 0, -1] } },
    b: { ...body, arms: { to: [0.2, 0.9, 0.3], pole: [0, -1, -0.4] } },
  };
}
const spiderPose = spider();

// Triceps.
const pushdownTop = { at: [0.16, 0.22, 0.24], pole: [0.2, -0.3, -1] };
const pushdownBottom = { at: [0.19, -0.22, 0.12], pole: [0.2, 0, -1] };
const kickback = (lean = 50) => ({ base: stand({ lean, knees: 0.06 }), a: { flex: -40, abduct: 6, bend: 90 }, b: { flex: -46, abduct: 6, bend: 4 } });
const overheadA = { flex: 168, abduct: 8, bend: 135 };
const overheadB = { flex: 172, abduct: 8, bend: 6 };
const skullA = { flex: 105, abduct: 6, bend: 118 };
const skullB = { flex: 92, abduct: 6, bend: 4 };

/** Sitting on the end of a bench with the forearms on the thighs, for wrist curls. */
function wristCurl(handsTogether = 0.12) {
  const base = { ...seated({ lean: 30, feetZ: 0.5, width: 0.16 }), head: [-10, 0, 0] };
  const arms = (wrist) => ({ to: [handsTogether, 0.66, 0.52], pole: [0.2, -1, -0.5], wrist });
  return { a: { ...base, arms: arms(-45) }, b: { ...base, arms: arms(40) }, props: [["bench", { at: [0, 0, -0.5] }]] };
}
const wristPose = wristCurl();

export const ARMS = [
  // ---- Curls ----
  { id: "barbell_reverse_curl", view: 60, props: [["barbell", {}]], ...curl() },
  { id: "reverse_curl", view: 60, props: [["barbell", { length: 1.3, plates: 0.18 }]], ...curl() },
  { id: "dumbbell_reverse_curl", view: 60, props: dumbbells(), ...curl() },
  { id: "zottman_curl", view: 60, props: dumbbells(), ...curl() },
  { id: "cable_reverse_curl", view: 70, props: [lowCable()], ...curl() },
  { id: "cable_hammer_curl", view: 70, props: [lowCable("hands", "rope")], a: { ...stand({}), arms: { flex: 3, abduct: 2, bend: 6 } }, b: { ...stand({}), arms: { flex: 8, abduct: 2, bend: 138 } } },
  { id: "single_arm_cable_curl", view: 70, props: [lowCable("handL", "d", [0.2, 0, 0.5])], ...oneCurl() },
  {
    id: "behind_the_body_cable_curl", view: 75,
    props: [lowCable("handL", "d", [0.2, 0, -0.6])],
    ...oneCurl(stand({ lean: 4 }), { flex: -28, abduct: 6, bend: 8 }, { flex: -18, abduct: 6, bend: 128 }),
  },
  {
    id: "high_cable_curl", view: 10,
    props: [["cable", { at: [1.1, 0, 0], height: 1.6, to: "handL", handle: "d" }], ["cable", { at: [-1.1, 0, 0], height: 1.6, to: "handR", handle: "d" }]],
    a: { ...stand({}), arms: { flex: 5, abduct: 84, bend: 10, twist: 90 } },
    b: { ...stand({}), arms: { flex: 5, abduct: 84, bend: 125, twist: 90 } },
  },
  {
    id: "drag_curl", view: 70, props: [["barbell", {}]],
    a: { ...stand({}), arms: { at: [0.22, -0.24, 0.14], pole: [0.3, 0, -1] } },
    b: { ...stand({}), arms: { at: [0.22, 0.18, 0.15], pole: [0.3, 0, -1] } },
  },
  { id: "cable_preacher_curl", view: 70, ...preacherPose, props: [...preacherPose.props, ["cable", { at: [0, 0, 1.0], height: 0.12, to: "hands", handle: "bar" }]] },
  { id: "machine_preacher_curl", view: 70, ...preacherPose, props: [...preacherPose.props, ["grip", { hand: "L" }], ["grip", { hand: "R" }]] },
  { id: "machine_curl", view: 40, ...preacherPose, props: [...preacherPose.props, ["pad", { at: { of: "elbowL", add: [0.12, 0, 0] }, size: [0.08, 0.12, 0.12] }], ["grip", { hand: "L" }], ["grip", { hand: "R" }]] },
  { id: "dumbbell_spider_curl", view: 70, ...spiderPose, props: [...spiderPose.props, ...dumbbells()] },
  { id: "ez_bar_spider_curl", view: 70, ...spiderPose, props: [...spiderPose.props, ["barbell", { length: 1.3, plates: 0.18 }]] },

  // ---- Triceps ----
  {
    id: "triceps_pushdown_band", view: 25,
    props: [["pullUpBar", { height: 2.1, z: 0.45 }], ["band", { from: [0, 2.1, 0.45], to: "handL" }], ["band", { from: [0, 2.1, 0.45], to: "handR" }]],
    a: { ...stand({ lean: 8 }), arms: pushdownTop }, b: { ...stand({ lean: 8 }), arms: pushdownBottom },
  },
  ...[["cable_triceps_kickback", [lowCable("handL", "d", [0.2, 0, 0.7])]], ["band_triceps_kickback", [["band", { from: "ankleL", to: "handL" }]]]].map(([id, props]) => {
    const k = kickback();
    return { id, view: 85, props, a: { ...k.base, armL: k.a, armR: { at: [-0.25, -0.15, 0.2], pole: [-0.3, 0, -1] } }, b: { ...k.base, armL: k.b, armR: { at: [-0.25, -0.15, 0.2], pole: [-0.3, 0, -1] } } };
  }),
  { id: "overhead_barbell_triceps_extension", view: 75, props: [["barbell", {}]], a: { ...stand({}), arms: overheadA }, b: { ...stand({}), arms: overheadB } },
  { id: "overhead_ez_bar_triceps_extension", view: 75, props: [["barbell", { length: 1.3, plates: 0.18 }]], a: { ...stand({}), arms: overheadA }, b: { ...stand({}), arms: overheadB } },
  {
    id: "overhead_band_triceps_extension", view: 75,
    props: [["band", { from: [0, 0.3, -0.5], to: "handL" }], ["band", { from: [0, 0.3, -0.5], to: "handR" }], ["post", { from: [0, 0, -0.55], to: [0, 0.5, -0.55], width: 0.1 }]],
    a: { ...stand({ lean: 15 }), legL: { to: [0.12, 0.07, 0.3] }, legR: { to: [-0.12, 0.07, -0.25] }, arms: { ...overheadA, abduct: 4 } },
    b: { ...stand({ lean: 15 }), legL: { to: [0.12, 0.07, 0.3] }, legR: { to: [-0.12, 0.07, -0.25] }, arms: { ...overheadB, flex: 155, abduct: 4 } },
  },
  { id: "dumbbell_skull_crusher", view: 70, props: [["bench", {}], ...dumbbells("neutral")], a: { ...onBench(), arms: skullA }, b: { ...onBench(), arms: skullB } },
  { id: "cable_skull_crusher", view: 70, props: [["bench", {}], ["cable", { at: [0, 0, -1.1], height: 0.15, to: "hands", handle: "bar" }]], a: { ...onBench(), arms: skullA }, b: { ...onBench(), arms: skullB } },
  {
    id: "jm_press", view: 70, props: [["bench", {}], ["barbell", {}]],
    a: { ...onBench(), arms: { at: [0.15, 0.48, 0.2], pole: [0.3, -1, 0.1] } },
    b: { ...onBench(), arms: { at: [0.15, 0.33, 0.62], pole: [0.3, -1, 0] } },
  },
  {
    id: "tate_press", view: 25, elevation: 20, props: [["bench", {}], ...dumbbells()],
    a: { ...onBench(), arms: { at: [0.2, 0.33, 0.62], pole: [1, 0, 0] } },
    b: { ...onBench(), arms: { at: [0.06, 0.28, 0.24], pole: [1, 0.4, 0] } },
  },
  {
    id: "machine_triceps_dip", view: 60,
    props: [["block", { at: [0, 0, -0.02], size: [0.4, BENCH + 0.05, 0.4] }], ["block", { at: [0, 0.5, -0.24], size: [0.4, 0.7, 0.08] }], ["grip", { hand: "L" }], ["grip", { hand: "R" }],
      ["post", { from: [0.33, 0, 0.1], to: [0.33, 0.75, 0.1] }], ["post", { from: [-0.33, 0, 0.1], to: [-0.33, 0.75, 0.1] }]],
    a: { ...seated({ height: BENCH + 0.05, feetZ: 0.45 }), arms: { at: [0.27, 0.08, 0.12], pole: [0.3, 0.4, -1] } },
    b: { ...seated({ height: BENCH + 0.05, feetZ: 0.45 }), arms: { at: [0.28, -0.22, 0.08], pole: [0.3, 0, -1] } },
  },
  {
    id: "machine_triceps_extension", view: 70,
    props: [["block", { at: [0, 0, -0.02], size: [0.4, BENCH + 0.05, 0.4] }], ["block", { at: [0, 0.86, 0.32], size: [0.5, 0.07, 0.3], turn: 30 }], ["grip", { hand: "L" }], ["grip", { hand: "R" }]],
    a: { ...seated({ height: BENCH + 0.05, feetZ: 0.45 }), arms: { flex: 58, abduct: 10, bend: 112 } },
    b: { ...seated({ height: BENCH + 0.05, feetZ: 0.45 }), arms: { flex: 58, abduct: 10, bend: 6 } },
  },

  // ---- Wrists ----
  { id: "barbell_wrist_curl", view: 80, ...wristPose, props: [...wristPose.props, ["barbell", {}]] },
  { id: "barbell_reverse_wrist_curl", view: 80, ...wristPose, props: [...wristPose.props, ["barbell", {}]] },
  { id: "wrist_curl", view: 80, ...wristPose, props: [...wristPose.props, ...dumbbells()] },
  { id: "reverse_wrist_curl", view: 80, ...wristPose, props: [...wristPose.props, ...dumbbells()] },
  { id: "cable_wrist_curl", view: 80, ...wristPose, props: [...wristPose.props, lowCable("hands", "bar", [0, 0, 1.0])] },
];
