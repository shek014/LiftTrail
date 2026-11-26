// Squats, lunges, deadlifts and hinges, hip thrusts, leg curls, and hip abduction and adduction.

import { STAND, BENCH, feet, stand, seated } from "./poses.js";

// ---- Squats ----

const squatTop = { pelvis: { at: [0, STAND - 0.01, 0], turn: [3, 0, 0] }, legs: { to: [0.17, 0.07, 0.02], pole: [0.5, 0, 1] } };
const squatBottom = { pelvis: { at: [0, 0.58, -0.2], turn: [28, 0, 0] }, spine: [6, 0, 0], head: [-20, 0, 0], legs: { to: [0.17, 0.07, 0.02], pole: [0.5, 0, 1] } };
/** Arms hanging straight down whatever the body's lean, by undoing it at the shoulder. */
const hanging = (lean, abduct = 10) => ({ flex: lean, abduct, bend: 5 });
const atChest = { at: [0.04, 0.26, 0.21], pole: [0.4, -1, 0] };
const handsOnHips = { at: [0.2, -0.04, 0.03], pole: [1, 0, -0.4] };

// ---- Lunges and split squats ----

const lungeTop = { pelvis: { at: [0, STAND, 0] }, legL: { to: [0.11, 0.07, 0], pole: [0, 0, 1] }, legR: { to: [-0.11, 0.07, 0], pole: [0, 0, 1] } };
const lungeBottom = {
  pelvis: { at: [0, 0.52, -0.05], turn: [3, 0, 0] },
  legL: { to: [0.12, 0.07, 0.42], pole: [0, 0, 1] },
  legR: { to: [-0.12, 0.08, -0.55], pole: [0, -0.6, 1], flat: false, point: 60 },
};
const reverseLungeBottom = { ...lungeBottom, pelvis: { at: [0, 0.52, -0.12], turn: [5, 0, 0] }, legL: { to: [0.12, 0.07, 0.32], pole: [0, 0, 1] }, legR: { to: [-0.12, 0.08, -0.62], pole: [0, -0.6, 1], flat: false, point: 60 } };
const lunge = (arms, bottom = lungeBottom) => ({ a: { ...lungeTop, ...arms }, b: { ...bottom, ...arms } });

const splitBench = ["bench", { at: [0, 0, -0.78], yaw: 90 }];
const splitLegs = { legL: { to: [0.12, 0.07, 0.36], pole: [0, 0, 1] }, legR: { to: [-0.12, BENCH + 0.07, -0.66], pole: [0, -0.6, 1], flat: false, point: 60 } };
const split = (arms) => ({
  a: { pelvis: { at: [0, 0.9, -0.08], turn: [5, 0, 0] }, ...splitLegs, ...arms },
  b: { pelvis: { at: [0, 0.56, -0.12], turn: [12, 0, 0] }, ...splitLegs, ...arms },
});

/** On the upper back, held there by both hands. */
const barOnBack = { of: "lumbar", add: [0, 0.4, -0.1], frame: "chest" };
const holdBarOnBack = { at: [0.42, 0.34, -0.1], pole: [0.3, -1, 0] };

const box = ["block", { at: [0, 0, 0.42], size: [0.55, 0.45, 0.45], color: 0x7c7c7c }];
const stepUp = (arms) => ({
  a: { pelvis: { at: [0, 0.86, 0.06], turn: [16, 0, 0] }, legL: { to: [0.11, 0.52, 0.42], pole: [0, 0, 1] }, legR: { to: [-0.11, 0.07, -0.08], pole: [0, 0, 1] }, ...arms },
  b: { pelvis: { at: [0, 1.4, 0.36], turn: [4, 0, 0] }, legL: { to: [0.11, 0.52, 0.42], pole: [0, 0, 1] }, legR: { to: [-0.11, 0.9, 0.52], pole: [0, 0, 1], flat: false, point: 10 }, ...arms },
});

// ---- Hinges ----

/** From the bottom of a lift (a) to standing (b). */
const lift = (bottom, lean, arms = (l) => hanging(l, 8)) => ({
  a: { ...bottom, head: [-lean * 0.45, 0, 0], arms: arms(lean) },
  b: { pelvis: { at: [0, STAND, 0] }, legs: bottom.legs, arms: arms(0) },
});
const deadliftBottom = { pelvis: { at: [0, 0.66, -0.27], turn: [50, 0, 0] }, legs: { to: [0.13, 0.07, 0.03], pole: [0.4, 0, 1] } };
const trapBarBottom = { pelvis: { at: [0, 0.6, -0.17], turn: [36, 0, 0] }, legs: { to: [0.14, 0.07, 0.02], pole: [0.4, 0, 1] } };
const sumoBottom = { pelvis: { at: [0, 0.64, -0.14], turn: [34, 0, 0] }, legs: { to: [0.34, 0.07, 0.06], pole: [1, 0, 0.6] } };
const rackPullBottom = { pelvis: { at: [0, 0.88, -0.2], turn: [45, 0, 0] }, legs: { to: [0.13, 0.07, 0.03], pole: [0.3, 0, 1] } };
const rdlBottom = { pelvis: { at: [0, 0.93, -0.18], turn: [72, 0, 0] }, legs: { to: [0.12, 0.07, 0.02], pole: [0.2, 0, 1] } };

/** Standing (a) to the bottom of a hinge (b), as in a Romanian deadlift. */
const hinge = (arms = (l) => hanging(l, 6), bottom = rdlBottom, lean = 72) => ({
  a: { pelvis: { at: [0, STAND, 0] }, legs: bottom.legs, arms: arms(0) },
  b: { ...bottom, head: [-lean * 0.45, 0, 0], arms: arms(lean) },
});

const swing = {
  a: { pelvis: { at: [0, 0.86, -0.2], turn: [58, 0, 0] }, head: [-28, 0, 0], legs: { to: [0.2, 0.07, 0.04], pole: [0.5, 0, 1] }, arms: { flex: 30, abduct: 0, bend: 2 } },
  b: { pelvis: { at: [0, STAND, 0], turn: [-3, 0, 0] }, legs: { to: [0.2, 0.07, 0.04], pole: [0.5, 0, 1] }, arms: { flex: 88, abduct: 0, bend: 2 } },
};

// ---- Hip thrusts (as in the barbell hip thrust sample) ----

const thrustA = { pelvis: { at: [0, 0.3, -0.12], turn: [-58, 0, 0] }, head: [22, 0, 0], legs: { to: [0.17, 0.07, 0.42], pole: [0.2, 0.3, 1] }, arms: { at: [0.27, -0.12, 0.2], pole: [1, 0.5, 0] } };
const thrustB = { pelvis: { at: [0, 0.56, -0.05], turn: [-86, 0, 0] }, head: [40, 0, 0], legs: { to: [0.17, 0.07, 0.42], pole: [0.2, 0.3, 1] }, arms: { at: [0.27, -0.12, 0.2], pole: [1, 0.5, 0] } };
const thrustBench = ["bench", { at: [0, 0, -0.68], yaw: 90 }];
const hipTop = (x = 0) => ({ of: "pelvis", add: [x, 0, 0.14], frame: "pelvis" });

// ---- Leg curls, kickbacks, abduction ----

const leaning = (lean = 10) => ({ ...stand({ lean }), legR: { to: [-0.11, 0.07, 0.02], pole: [0, 0, 1] }, arms: { to: [0.22, 1.08, 0.45], pole: [0.3, -1, -0.3] } });
const handles = [["post", { from: [0.25, 0, 0.5], to: [0.25, 1.1, 0.5] }], ["post", { from: [-0.25, 0, 0.5], to: [-0.25, 1.1, 0.5] }], ["grip", { hand: "L" }], ["grip", { hand: "R" }]];
const proneFloor = (legs) => ({ pelvis: { at: [0, 0.12, 0], turn: [90, 0, 0] }, head: [-15, 0, 0], arms: { flex: 160, abduct: 25, bend: 110 }, legs });
const proneBench = (legs) => ({ pelvis: { at: [0, BENCH + 0.12, -0.1], turn: [90, 0, 0] }, head: [-15, 0, 0], arms: { flex: 60, abduct: 15, bend: 30 }, legs });

const sideStance = { pelvis: { at: [0, STAND, 0] }, legR: { to: [-0.11, 0.07, 0], pole: [0, 0, 1] }, armL: handsOnHips, armR: { at: [-0.35, 0.05, 0.1], pole: [-1, -0.3, -0.3] } };

// ---- Machines and bars for the classic leg exercises ----

/** A bar resting on the front of the shoulders, held with the elbows high. */
const frontRack = { of: "lumbar", add: [0, 0.4, 0.16], frame: "chest" };
const rackArms = { at: [0.2, 0.38, 0.2], pole: [0.3, -0.5, 1] };
const stiffBottom = { pelvis: { at: [0, 0.98, -0.15], turn: [82, 0, 0] }, legs: { to: [0.12, 0.07, 0.02], pole: [0.2, 0, 1] } };

const legPressProps = [["block", { at: [0, 0, -0.1], size: [0.45, 0.35, 0.5], color: 0xc8c8c8 }], ["block", { at: [0, 0.35, -0.35], size: [0.45, 0.07, 0.7], turn: 45 }], ["pad", { at: { of: "feet", add: [0, 0.02, 0.1] }, size: [0.6, 0.55, 0.06], turn: [-38, 0, 0] }]];
const legMachine = [["block", { at: [0, 0, -0.02], size: [0.42, BENCH + 0.05, 0.42] }], ["block", { at: [0, 0.55, -0.25], size: [0.42, 0.8, 0.08], turn: -10 }]];
const legSeat = { pelvis: { at: [0, BENCH + 0.15, 0], turn: [-10, 0, 0] }, arms: { at: [0.27, -0.2, 0.1], pole: [1, 0, -0.3] } };
const hipMachine = [["block", { at: [0, 0, -0.02], size: [0.45, BENCH + 0.05, 0.42] }], ["block", { at: [0, 0.55, -0.25], size: [0.45, 0.8, 0.08], turn: -15 }]];
const hipSeat = { pelvis: { at: [0, BENCH + 0.15, 0], turn: [-15, 0, 0] }, arms: { at: [0.27, -0.2, 0.1], pole: [1, 0, -0.3] } };
const calfMachine = [["block", { at: [0, 0, 0.05], size: [0.5, 0.05, 0.35], color: 0xc8c8c8 }], ["post", { from: [0.38, 0, -0.2], to: [0.38, 1.7, -0.2] }], ["post", { from: [-0.38, 0, -0.2], to: [-0.38, 1.7, -0.2] }],
  ["pad", { at: { of: "shoulderL", add: [-0.02, 0.06, 0] }, size: [0.14, 0.06, 0.16] }], ["pad", { at: { of: "shoulderR", add: [0.02, 0.06, 0] }, size: [0.14, 0.06, 0.16] }]];
const holdPads = { at: [0.3, 0.42, 0.02], pole: [1, -1, 0] };
const romanChair = [["block", { at: [0, 0.82, 0.15], size: [0.4, 0.08, 0.35], turn: -45 }], ["block", { at: [0, 0, -0.75], size: [0.4, 0.32, 0.12], color: 0x7c7c7c }],
  ["post", { from: [0, 0, 0.3], to: [0, 0.8, 0.3] }], ["post", { from: [0, 0, 0.3], to: [0, 0, -0.75] }]];

export const LEGS = [
  // ---- Squats ----
  { id: "bodyweight_squat", view: 55, a: { ...squatTop, arms: { at: [0.18, -0.15, 0.12], pole: [0.3, 0, -1] } }, b: { ...squatBottom, arms: { at: [0.16, 0.3, 0.55], pole: [0.3, -1, 0] } } },
  { id: "dumbbell_goblet_squat", view: 50, props: [["dumbbell", { hold: "end" }]], a: { ...squatTop, arms: atChest }, b: { ...squatBottom, arms: atChest } },
  { id: "dumbbell_squat", view: 55, props: [["dumbbell", { hand: "L", grip: "neutral" }], ["dumbbell", { hand: "R", grip: "neutral" }]], a: { ...squatTop, arms: hanging(3, 14) }, b: { ...squatBottom, arms: hanging(34, 26) } },
  { id: "landmine_squat", view: 60, props: [["landmine", { pivot: [0, 0.05, 1.6] }]], a: { ...squatTop, arms: atChest }, b: { ...squatBottom, arms: atChest } },
  { id: "landmine_thruster", view: 60, props: [["landmine", { pivot: [0, 0.05, 1.6] }]], a: { ...squatBottom, arms: atChest }, b: { ...squatTop, arms: { at: [0.04, 0.62, 0.5], pole: [0.4, -1, 0] } } },
  {
    id: "belt_squat", view: 50,
    props: [["block", { at: [0.2, 0, 0.02], size: [0.3, 0.25, 0.5] }], ["block", { at: [-0.2, 0, 0.02], size: [0.3, 0.25, 0.5] }], ["dipBelt", {}], ["post", { from: [0.3, 0.25, 0.5], to: [0.3, 1.25, 0.5] }], ["post", { from: [-0.3, 0.25, 0.5], to: [-0.3, 1.25, 0.5] }], ["grip", { hand: "L" }], ["grip", { hand: "R" }]],
    a: { pelvis: { at: [0, STAND + 0.24, 0] }, legs: { to: [0.2, 0.32, 0.02], pole: [0.5, 0, 1] }, arms: { to: [0.3, 1.25, 0.5], pole: [0.3, -1, -0.5] } },
    b: { pelvis: { at: [0, 0.82, -0.12], turn: [12, 0, 0] }, legs: { to: [0.2, 0.32, 0.02], pole: [0.5, 0, 1] }, arms: { to: [0.3, 1.2, 0.5], pole: [0.3, -1, -0.5] } },
  },
  {
    id: "pendulum_squat", view: 70,
    props: [["block", { at: [0, 0, 0.3], size: [0.6, 0.12, 0.5], color: 0xc8c8c8 }], ["pad", { at: { of: "lumbar", add: [0, 0.2, -0.15], frame: "chest" }, size: [0.4, 0.55, 0.06], turn: [-12, 0, 0] }],
      ["post", { from: [0, 0, -0.55], to: [0, 1.9, -0.55], width: 0.08 }], ["post", { from: [0, 1.9, -0.55], to: [0, 1.6, -0.1] }]],
    a: { pelvis: { at: [0, STAND + 0.05, -0.05], turn: [-8, 0, 0] }, legs: { to: [0.16, 0.19, 0.3], pole: [0.4, 0, 1] }, arms: { at: [0.22, 0.42, 0.08], pole: [1, -1, 0] } },
    b: { pelvis: { at: [0, 0.62, -0.32], turn: [4, 0, 0] }, legs: { to: [0.16, 0.19, 0.3], pole: [0.4, 0, 1] }, arms: { at: [0.22, 0.42, 0.08], pole: [1, -1, 0] } },
  },

  // ---- Lunges, split squats and step-ups ----
  { id: "bodyweight_lunge", view: 80, ...lunge({ arms: handsOnHips }) },
  { id: "barbell_lunge", view: 70, props: [["barbell", { at: barOnBack }]], ...lunge({ arms: holdBarOnBack }) },
  { id: "smith_machine_lunge", view: 60, props: [["smith", { at: barOnBack }]], ...lunge({ arms: holdBarOnBack }) },
  { id: "landmine_reverse_lunge", view: 70, props: [["landmine", { pivot: [0, 0.05, 1.6] }]], ...lunge({ arms: atChest }, reverseLungeBottom) },
  { id: "bulgarian_split_squat", view: 80, props: [splitBench, ["dumbbell", { hand: "L", grip: "neutral" }], ["dumbbell", { hand: "R", grip: "neutral" }]], ...split({ arms: hanging(8, 12) }) },
  { id: "barbell_bulgarian_split_squat", view: 70, props: [splitBench, ["barbell", { at: barOnBack }]], ...split({ arms: holdBarOnBack }) },
  { id: "smith_machine_bulgarian_split_squat", view: 60, props: [splitBench, ["smith", { at: barOnBack }]], ...split({ arms: holdBarOnBack }) },
  { id: "bodyweight_bulgarian_split_squat", view: 80, props: [splitBench], ...split({ arms: handsOnHips }) },
  { id: "barbell_step_up", view: 75, props: [box, ["barbell", { at: barOnBack }]], ...stepUp({ arms: holdBarOnBack }) },
  { id: "bodyweight_step_up", view: 75, props: [box], ...stepUp({ arms: handsOnHips }) },

  // ---- Deadlifts and hinges ----
  { id: "dumbbell_deadlift", view: 65, props: [["dumbbell", { hand: "L" }], ["dumbbell", { hand: "R" }]], ...lift(deadliftBottom, 50, (l) => hanging(l, 12)) },
  { id: "kettlebell_deadlift", view: 65, props: [["kettlebell", { hold: "both" }]], ...lift(deadliftBottom, 50, (l) => ({ flex: l, abduct: -6, bend: 3 })) },
  { id: "trap_bar_deadlift", view: 55, props: [["trapBar", {}]], ...lift(trapBarBottom, 36, (l) => hanging(l, 14)) },
  { id: "sumo_deadlift", view: 40, props: [["barbell", {}]], ...lift(sumoBottom, 34, (l) => hanging(l, 2)) },
  {
    id: "rack_pull", view: 65,
    props: [["barbell", {}], ["block", { at: [0.62, 0, 0.12], size: [0.12, 0.54, 0.12], color: 0xc8c8c8 }], ["block", { at: [-0.62, 0, 0.12], size: [0.12, 0.54, 0.12], color: 0xc8c8c8 }]],
    ...lift(rackPullBottom, 45, (l) => hanging(l, 8)),
  },
  { id: "kettlebell_romanian_deadlift", view: 75, props: [["kettlebell", { hold: "both" }]], ...hinge((l) => ({ flex: l, abduct: -6, bend: 3 })) },
  { id: "cable_romanian_deadlift", view: 75, props: [["cable", { at: [0, 0, 0.75], height: 0.1, to: "hands", handle: "bar" }]], ...hinge() },
  { id: "landmine_romanian_deadlift", view: 70, props: [["landmine", { pivot: [0, 0.05, 1.55] }]], ...hinge((l) => ({ flex: l - 4, abduct: -8, bend: 3 })) },
  {
    id: "single_leg_romanian_deadlift", view: 80, props: [["dumbbell", { hand: "R", grip: "neutral" }]],
    a: { pelvis: { at: [0, STAND, 0] }, legR: { to: [-0.1, 0.07, 0], pole: [0, 0, 1] }, legL: { to: [0.1, 0.12, -0.12], pole: [0, 0, 1], flat: false, point: 20 }, armR: hanging(0, 8), armL: { at: [0.3, -0.15, 0.1], pole: [1, 0, -0.3] } },
    b: { pelvis: { at: [0, 0.97, -0.08], turn: [76, 0, 0] }, head: [-30, 0, 0], legR: { to: [-0.1, 0.07, 0], pole: [0, 0, 1] }, legL: { to: [0.1, 0.92, -0.85], pole: [0, -1, 0], flat: false, point: 10 }, armR: hanging(76, 8), armL: { at: [0.45, 0.05, 0.1], pole: [1, 0, -0.3] } },
  },
  {
    id: "band_good_morning", view: 80,
    props: [["band", { from: "ankleL", to: "handL" }], ["band", { from: "ankleR", to: "handR" }]],
    a: { pelvis: { at: [0, STAND, 0] }, legs: feet(0.13), arms: { at: [0.26, 0.44, 0.03], pole: [1, -1, 0] } },
    b: { pelvis: { at: [0, 0.93, -0.18], turn: [76, 0, 0] }, head: [-30, 0, 0], legs: feet(0.13), arms: { at: [0.26, 0.44, 0.03], pole: [1, -1, 0] } },
  },
  {
    id: "cable_pull_through", view: 80,
    props: [["cable", { at: [0, 0, -1.0], height: 0.1, to: "hands", handle: "rope" }]],
    a: { ...rdlBottom, legs: { to: [0.2, 0.07, 0.02], pole: [0.4, 0, 1] }, head: [-30, 0, 0], arms: { flex: 48, abduct: -4, bend: 3 } },
    b: { pelvis: { at: [0, STAND, 0] }, legs: { to: [0.2, 0.07, 0.02], pole: [0.4, 0, 1] }, arms: { flex: -8, abduct: -4, bend: 3 } },
  },
  { id: "kettlebell_swing", view: 80, props: [["kettlebell", { hold: "swing" }]], ...swing },
  { id: "dumbbell_swing", view: 80, props: [["dumbbell", { hold: "end" }]], ...swing },
  {
    id: "machine_back_extension", view: 80,
    props: [["block", { at: [0, 0, -0.02], size: [0.42, BENCH + 0.05, 0.42] }], ["pad", { at: { of: "lumbar", add: [0, 0.3, -0.16], frame: "chest" }, size: [0.4, 0.2, 0.08] }], ["post", { from: [0, 0, -0.5], to: [0, 1.3, -0.5] }]],
    a: { ...seated({ height: BENCH + 0.05, lean: 40, feetZ: 0.45 }), armL: { at: [-0.08, 0.27, 0.17], pole: [0.3, -1, 0] }, armR: { at: [0.08, 0.25, 0.18], pole: [-0.3, -1, 0] } },
    b: { ...seated({ height: BENCH + 0.05, lean: -12, feetZ: 0.45 }), armL: { at: [-0.08, 0.27, 0.17], pole: [0.3, -1, 0] }, armR: { at: [0.08, 0.25, 0.18], pole: [-0.3, -1, 0] } },
  },

  // ---- Hip thrusts ----
  { id: "dumbbell_hip_thrust", view: 60, props: [thrustBench, ["dumbbell", { at: hipTop() }]], a: { ...thrustA, arms: { at: [0.1, -0.12, 0.2], pole: [1, 0.5, 0] } }, b: { ...thrustB, arms: { at: [0.1, -0.12, 0.2], pole: [1, 0.5, 0] } } },
  { id: "smith_machine_hip_thrust", view: 55, props: [thrustBench, ["smith", {}]], a: thrustA, b: thrustB },
  {
    id: "band_hip_thrust", view: 55,
    props: [thrustBench, ["band", { from: [0.32, 0.02, -0.12], to: hipTop(0.16) }], ["band", { from: [-0.32, 0.02, -0.12], to: hipTop(-0.16) }], ["band", { from: hipTop(0.17), to: hipTop(-0.17) }]],
    a: { ...thrustA, arms: { at: [0.3, -0.1, 0.05], pole: [1, 0.5, 0] } }, b: { ...thrustB, arms: { at: [0.3, -0.1, 0.05], pole: [1, 0.5, 0] } },
  },
  {
    id: "machine_hip_thrust", view: 55,
    props: [thrustBench, ["pad", { at: hipTop(), size: [0.42, 0.06, 0.18] }], ["post", { from: [0.32, 0, 0.0], to: [0.32, 0.7, 0.0] }], ["post", { from: [-0.32, 0, 0.0], to: [-0.32, 0.7, 0.0] }]],
    a: { ...thrustA, arms: { at: [0.3, -0.1, 0.12], pole: [1, 0.5, 0] } }, b: { ...thrustB, arms: { at: [0.3, -0.1, 0.12], pole: [1, 0.5, 0] } },
  },

  // ---- Leg curls ----
  { id: "standing_leg_curl", view: 85, props: [...handles, ["pad", { at: { of: "ankleL", add: [0, 0.02, -0.06] }, size: [0.14, 0.08, 0.08] }]], a: { ...leaning(), legL: { flex: 4, abduct: 2, bend: 4, flat: false } }, b: { ...leaning(), legL: { flex: 4, abduct: 2, bend: 112, flat: false } } },
  { id: "cable_leg_curl", view: 85, props: [["cable", { at: [0.1, 0, 0.9], height: 0.1, to: "ankleL", handle: "strap" }]], a: { ...leaning(25), arms: { to: [0.22, 1.2, 0.75], pole: [0.3, -1, -0.3] }, legL: { flex: 4, abduct: 2, bend: 4, flat: false } }, b: { ...leaning(25), arms: { to: [0.22, 1.2, 0.75], pole: [0.3, -1, -0.3] }, legL: { flex: 4, abduct: 2, bend: 112, flat: false } } },
  { id: "band_leg_curl", view: 85, props: [["post", { from: [0, 0, -1.1], to: [0, 0.3, -1.1], width: 0.1 }], ["band", { from: [0, 0.15, -1.05], to: "ankleL" }], ["band", { from: [0, 0.15, -1.05], to: "ankleR" }]], a: proneFloor({ flex: 0, abduct: 3, bend: 3, flat: false, point: 0 }), b: proneFloor({ flex: 0, abduct: 3, bend: 115, flat: false, point: 0 }) },
  { id: "dumbbell_leg_curl", view: 85, props: [["bench", { at: [0, 0, 0.05] }], ["dumbbell", { at: { of: "feet", add: [0, 0, 0] } }]], a: proneBench({ flex: -5, abduct: 2, bend: 25, flat: false }), b: proneBench({ flex: -5, abduct: 2, bend: 120, flat: false }) },
  {
    id: "nordic_curl", view: 85, props: [["block", { at: [0, 0, -0.42], size: [0.4, 0.15, 0.12], color: 0x7c7c7c }]],
    ...(() => {
      const kneel = (angle) => {
        const r = (angle * Math.PI) / 180;
        return {
          pelvis: { at: [0, 0.08 + 0.5 * Math.cos(r), 0.5 * Math.sin(r)], turn: [angle, 0, 0] },
          legs: { to: [0.12, 0.08, -0.42], pole: [0, -0.3, 1], flat: false, point: 70 },
          head: [-10, 0, 0],
          arms: { at: [0.22, 0.2, 0.3], pole: [0.3, -1, -0.5] },
        };
      };
      return { a: kneel(4), b: kneel(62) };
    })(),
  },

  // ---- Kickbacks ----
  { id: "machine_glute_kickback", view: 85, props: [...handles, ["pad", { at: { of: "ankleL", add: [0, 0.05, -0.08] }, size: [0.14, 0.12, 0.08] }]], a: { ...leaning(32), legL: { flex: 45, abduct: 2, bend: 90, flat: false } }, b: { ...leaning(32), legL: { flex: -28, abduct: 2, bend: 15, flat: false } } },
  { id: "band_kickback", view: 85, props: [["post", { from: [0, 0, 0.55], to: [0, 1.15, 0.55], width: 0.1 }], ["band", { from: [0, 0.08, 0.55], to: "ankleL" }]], a: { ...leaning(25), arms: { to: [0.05, 1.1, 0.5], pole: [0.3, -1, -0.3] }, legL: { flex: 8, abduct: 2, bend: 8, flat: false } }, b: { ...leaning(25), arms: { to: [0.05, 1.1, 0.5], pole: [0.3, -1, -0.3] }, legL: { flex: -35, abduct: 2, bend: 8, flat: false } } },

  // ---- Abduction and adduction ----
  { id: "cable_hip_abduction", view: 5, props: [["cable", { at: [-0.65, 0, 0], height: 0.1, to: "ankleL", handle: "strap" }]], a: { ...sideStance, legL: { flex: 0, abduct: -3, bend: 2, flat: false } }, b: { ...sideStance, legL: { flex: 0, abduct: 35, bend: 2, flat: false } } },
  { id: "cable_hip_adduction", view: 5, props: [["cable", { at: [0.95, 0, 0], height: 0.1, to: "ankleL", handle: "strap" }]], a: { ...sideStance, armR: handsOnHips, armL: { at: [0.42, 0.05, 0.1], pole: [1, -0.3, -0.3] }, legR: { to: [-0.13, 0.07, 0], pole: [0, 0, 1] }, legL: { flex: 0, abduct: 30, bend: 2, flat: false } }, b: { ...sideStance, armR: handsOnHips, armL: { at: [0.42, 0.05, 0.1], pole: [1, -0.3, -0.3] }, legR: { to: [-0.13, 0.07, 0], pole: [0, 0, 1] }, legL: { flex: 8, abduct: -12, bend: 2, flat: false } } },
  { id: "band_hip_adduction", view: 5, props: [["post", { from: [0.95, 0, 0], to: [0.95, 0.4, 0], width: 0.1 }], ["band", { from: [0.92, 0.1, 0], to: "ankleL" }]], a: { ...sideStance, armR: handsOnHips, armL: handsOnHips, legR: { to: [-0.13, 0.07, 0], pole: [0, 0, 1] }, legL: { flex: 0, abduct: 30, bend: 2, flat: false } }, b: { ...sideStance, armR: handsOnHips, armL: handsOnHips, legR: { to: [-0.13, 0.07, 0], pole: [0, 0, 1] }, legL: { flex: 8, abduct: -12, bend: 2, flat: false } } },
  {
    id: "seated_band_hip_abduction", view: 15, props: [["block", { at: [0, 0, -0.04], size: [0.45, BENCH, 0.4] }], ["loop", { at: "knee" }]],
    a: { ...seated({ feetZ: 0.48, width: 0.16 }), legs: { to: [0.16, 0.07, 0.48], pole: [0.15, 0.3, 1] }, arms: { at: [0.3, -0.25, 0.05], pole: [1, 0, -0.3] } },
    b: { ...seated({ feetZ: 0.48, width: 0.16 }), legs: { to: [0.16, 0.07, 0.48], pole: [1, 0.3, 0.6] }, arms: { at: [0.3, -0.25, 0.05], pole: [1, 0, -0.3] } },
  },
  {
    id: "banded_lateral_walk", view: 10, props: [["loop", { at: "knee" }]],
    a: { ...stand({ knees: 0.12, lean: 15 }), legL: { to: [0.13, 0.07, 0.04], pole: [0.4, 0, 1] }, legR: { to: [-0.13, 0.07, 0.04], pole: [-0.4, 0, 1] }, arms: handsOnHips },
    b: { ...stand({ knees: 0.12, lean: 15 }), pelvis: { at: [0.08, STAND - 0.15, -0.1], turn: [15, 0, 0] }, legL: { to: [0.38, 0.07, 0.04], pole: [0.4, 0, 1] }, legR: { to: [-0.13, 0.07, 0.04], pole: [-0.4, 0, 1] }, arms: handsOnHips },
  },
  {
    id: "leg_press_calf_raise", view: 80,
    props: [["block", { at: [0, 0, -0.1], size: [0.45, 0.35, 0.5], color: 0xc8c8c8 }], ["block", { at: [0, 0.35, -0.35], size: [0.45, 0.07, 0.7], turn: 45 }], ["pad", { at: { of: "feet", add: [0, 0.02, 0.1] }, size: [0.6, 0.55, 0.06], turn: [-38, 0, 0] }]],
    a: { pelvis: { at: [0, 0.5, 0], turn: [-45, 0, 0] }, legs: { flex: 102, abduct: 6, bend: 4, flat: false, point: -15 }, arms: { at: [0.3, -0.2, 0.15], pole: [1, 0, -0.3] } },
    b: { pelvis: { at: [0, 0.5, 0], turn: [-45, 0, 0] }, legs: { flex: 102, abduct: 6, bend: 4, flat: false, point: 30 }, arms: { at: [0.3, -0.2, 0.15], pole: [1, 0, -0.3] } },
  },
  // ---- Classic squats ----
  { id: "barbell_back_squat", view: 60, props: [["barbell", { at: barOnBack }]], a: { ...squatTop, arms: holdBarOnBack }, b: { ...squatBottom, arms: holdBarOnBack } },
  { id: "box_squat", view: 70, props: [["block", { at: [0, 0, -0.32], size: [0.45, 0.45, 0.4], color: 0x7c7c7c }], ["barbell", { at: barOnBack }]], a: { ...squatTop, arms: holdBarOnBack }, b: { ...squatBottom, arms: holdBarOnBack } },
  { id: "smith_machine_squat", view: 50, props: [["smith", { at: barOnBack }]], a: { ...squatTop, arms: holdBarOnBack }, b: { ...squatBottom, arms: holdBarOnBack } },
  { id: "front_squat", view: 60, props: [["barbell", { at: frontRack }]], a: { ...squatTop, arms: rackArms }, b: { ...squatBottom, spine: [0, 0, 0], pelvis: { at: [0, 0.56, -0.12], turn: [18, 0, 0] }, arms: rackArms } },
  { id: "smith_machine_front_squat", view: 50, props: [["smith", { at: frontRack }]], a: { ...squatTop, arms: rackArms }, b: { ...squatBottom, spine: [0, 0, 0], pelvis: { at: [0, 0.56, -0.12], turn: [18, 0, 0] }, arms: rackArms } },
  {
    id: "hack_squat", view: 70,
    props: [["block", { at: [0, 0, 0.3], size: [0.6, 0.12, 0.5], color: 0xc8c8c8 }], ["pad", { at: { of: "lumbar", add: [0, 0.2, -0.15], frame: "chest" }, size: [0.4, 0.55, 0.06], turn: [-12, 0, 0] }],
      ["pad", { at: { of: "shoulderL", add: [-0.05, 0.05, 0] }, size: [0.12, 0.06, 0.14] }], ["pad", { at: { of: "shoulderR", add: [0.05, 0.05, 0] }, size: [0.12, 0.06, 0.14] }],
      ["post", { from: [0.32, 0, -0.5], to: [0.32, 1.7, -0.75] }], ["post", { from: [-0.32, 0, -0.5], to: [-0.32, 1.7, -0.75] }]],
    a: { pelvis: { at: [0, STAND + 0.05, -0.05], turn: [-8, 0, 0] }, legs: { to: [0.16, 0.19, 0.3], pole: [0.4, 0, 1] }, arms: { at: [0.26, 0.45, 0.02], pole: [1, -1, 0] } },
    b: { pelvis: { at: [0, 0.62, -0.32], turn: [4, 0, 0] }, legs: { to: [0.16, 0.19, 0.3], pole: [0.4, 0, 1] }, arms: { at: [0.26, 0.45, 0.02], pole: [1, -1, 0] } },
  },
  { id: "leg_press", view: 80, props: legPressProps, a: legPress({ flex: 80, abduct: 8, bend: 12, flat: false }), b: legPress({ flex: 125, abduct: 10, bend: 100, flat: false }) },
  {
    id: "single_leg_press", view: 80, props: legPressProps,
    a: { ...legPress({}), legs: undefined, legL: { flex: 80, abduct: 6, bend: 12, flat: false }, legR: { flex: 70, abduct: 10, bend: 95, flat: false } },
    b: { ...legPress({}), legs: undefined, legL: { flex: 125, abduct: 8, bend: 100, flat: false }, legR: { flex: 70, abduct: 10, bend: 95, flat: false } },
  },
  {
    id: "leg_extension", view: 75, props: [...legMachine, ["pad", { at: { of: "ankleL", add: [-0.1, 0, 0.05] }, size: [0.42, 0.08, 0.08] }]],
    a: { ...legSeat, legs: { flex: 90, abduct: 4, bend: 92, flat: false } }, b: { ...legSeat, legs: { flex: 90, abduct: 4, bend: 6, flat: false } },
  },
  {
    id: "single_leg_extension", view: 75, props: [...legMachine, ["pad", { at: { of: "ankleL", add: [0, 0, 0.05] }, size: [0.16, 0.08, 0.08] }]],
    a: { ...legSeat, legL: { flex: 90, abduct: 4, bend: 92, flat: false }, legR: { flex: 90, abduct: 6, bend: 92, flat: false } },
    b: { ...legSeat, legL: { flex: 90, abduct: 4, bend: 6, flat: false }, legR: { flex: 90, abduct: 6, bend: 92, flat: false } },
  },
  {
    id: "seated_leg_curl", view: 75, props: [...legMachine, ["pad", { at: { of: "kneeL", add: [-0.1, 0.08, -0.05] }, size: [0.42, 0.07, 0.09] }], ["pad", { at: { of: "ankleL", add: [-0.1, 0, -0.06] }, size: [0.42, 0.08, 0.08] }]],
    a: { ...legSeat, legs: { flex: 90, abduct: 4, bend: 8, flat: false } }, b: { ...legSeat, legs: { flex: 90, abduct: 4, bend: 105, flat: false } },
  },
  {
    id: "lying_leg_curl", view: 85, props: [["bench", { at: [0, 0, 0.05] }], ["pad", { at: { of: "ankleL", add: [-0.1, 0.06, 0] }, size: [0.42, 0.08, 0.08] }]],
    a: proneBench({ flex: -5, abduct: 2, bend: 8, flat: false }), b: proneBench({ flex: -5, abduct: 2, bend: 115, flat: false }),
  },

  // ---- Classic lunges and step-ups ----
  { id: "dumbbell_lunge", view: 75, props: [["dumbbell", { hand: "L", grip: "neutral" }], ["dumbbell", { hand: "R", grip: "neutral" }]], ...lunge({ arms: hanging(3, 12) }) },
  { id: "walking_lunge", view: 75, props: [["dumbbell", { hand: "L", grip: "neutral" }], ["dumbbell", { hand: "R", grip: "neutral" }]], ...lunge({ arms: hanging(3, 12) }) },
  { id: "kettlebell_lunge", view: 75, props: [["kettlebell", { hand: "L" }], ["kettlebell", { hand: "R" }]], ...lunge({ arms: hanging(3, 12) }) },
  { id: "reverse_lunge", view: 75, props: [["dumbbell", { hand: "L", grip: "neutral" }], ["dumbbell", { hand: "R", grip: "neutral" }]], ...lunge({ arms: hanging(4, 12) }, reverseLungeBottom) },
  { id: "dumbbell_step_up", view: 75, props: [box, ["dumbbell", { hand: "L", grip: "neutral" }], ["dumbbell", { hand: "R", grip: "neutral" }]], ...stepUp({ arms: hanging(10, 12) }) },
  { id: "kettlebell_step_up", view: 75, props: [box, ["kettlebell", { hand: "L" }], ["kettlebell", { hand: "R" }]], ...stepUp({ arms: hanging(10, 12) }) },

  // ---- Classic hinges ----
  { id: "deadlift", view: 65, props: [["barbell", {}]], ...lift(deadliftBottom, 50, (l) => hanging(l, 12)) },
  { id: "smith_machine_deadlift", view: 55, props: [["smith", {}]], ...lift(deadliftBottom, 50, (l) => hanging(l, 12)) },
  { id: "romanian_deadlift", view: 75, props: [["barbell", {}]], ...hinge((l) => hanging(l, 10)) },
  { id: "smith_machine_romanian_deadlift", view: 60, props: [["smith", {}]], ...hinge((l) => hanging(l, 10)) },
  { id: "dumbbell_romanian_deadlift", view: 75, props: [["dumbbell", { hand: "L" }], ["dumbbell", { hand: "R" }]], ...hinge((l) => hanging(l, 10)) },
  { id: "stiff_leg_deadlift", view: 75, props: [["barbell", {}]], ...hinge((l) => hanging(l, 10), stiffBottom, 82) },
  {
    id: "good_morning", view: 80, props: [["barbell", { at: barOnBack }]],
    a: { pelvis: { at: [0, STAND, 0] }, legs: feet(0.13), arms: holdBarOnBack },
    b: { pelvis: { at: [0, 0.93, -0.18], turn: [76, 0, 0] }, head: [-30, 0, 0], legs: feet(0.13), arms: holdBarOnBack },
  },
  {
    id: "smith_machine_good_morning", view: 65, props: [["smith", { at: barOnBack }]],
    a: { pelvis: { at: [0, STAND, 0] }, legs: feet(0.13), arms: holdBarOnBack },
    b: { pelvis: { at: [0, 0.93, -0.18], turn: [76, 0, 0] }, head: [-30, 0, 0], legs: feet(0.13), arms: holdBarOnBack },
  },
  { id: "back_extension", view: 85, props: romanChair, ...backExtension() },
  { id: "weighted_back_extension", view: 85, props: [...romanChair, ["plate", { at: "hands", facing: "forward" }]], ...backExtension() },

  // ---- Glute bridges and kickbacks ----
  { id: "glute_bridge", view: 80, ...bridge() },
  { id: "barbell_glute_bridge", view: 70, props: [["barbell", { at: hipTop() }]], ...bridge({ at: [0.27, -0.12, 0.2], pole: [1, 0.5, 0] }) },
  {
    id: "single_leg_glute_bridge", view: 80,
    ...(() => {
      const b = bridge();
      const raised = { flex: 45, abduct: 2, bend: 0, flat: false, point: 20 };
      return { a: { ...b.a, legs: undefined, legL: b.a.legs, legR: raised }, b: { ...b.b, legs: undefined, legL: b.b.legs, legR: raised } };
    })(),
  },
  {
    id: "cable_kickback", view: 85, props: [["cable", { at: [0.1, 0, 0.8], height: 0.1, to: "ankleL", handle: "strap" }]],
    a: { ...leaning(25), arms: { to: [0.22, 1.2, 0.75], pole: [0.3, -1, -0.3] }, legL: { flex: 20, abduct: 2, bend: 10, flat: false } },
    b: { ...leaning(25), arms: { to: [0.22, 1.2, 0.75], pole: [0.3, -1, -0.3] }, legL: { flex: -35, abduct: 2, bend: 10, flat: false } },
  },

  // ---- Calf raises ----
  { id: "standing_calf_raise", view: 70, props: calfMachine, ...calfRaise(holdPads) },
  { id: "smith_machine_calf_raise", view: 60, props: [["smith", { at: barOnBack }]], ...calfRaise(holdBarOnBack) },
  { id: "barbell_calf_raise", view: 70, props: [["barbell", { at: barOnBack }]], ...calfRaise(holdBarOnBack) },
  { id: "dumbbell_calf_raise", view: 70, props: [["dumbbell", { hand: "L", grip: "neutral" }], ["dumbbell", { hand: "R", grip: "neutral" }]], ...calfRaise(hanging(0, 12)) },
  { id: "bodyweight_calf_raise", view: 70, ...calfRaise(handsOnHips) },
  { id: "seated_calf_raise", view: 75, props: [["block", { at: [0, 0, -0.04], size: [0.42, BENCH, 0.4] }], ["pad", { at: { of: "kneeL", add: [-0.12, 0.07, 0.02] }, size: [0.45, 0.06, 0.14] }]], ...seatedCalf({ at: [0.25, -0.1, 0.35], pole: [1, 0, -0.3] }) },
  {
    id: "seated_dumbbell_calf_raise", view: 75,
    props: [["block", { at: [0, 0, -0.04], size: [0.42, BENCH, 0.4] }], ["dumbbell", { at: { of: "kneeL", add: [0, 0.07, 0.02] }, grip: "across" }], ["dumbbell", { at: { of: "kneeR", add: [0, 0.07, 0.02] }, grip: "across" }]],
    ...seatedCalf({ at: [0.16, -0.12, 0.42], pole: [1, 0, -0.3] }),
  },

  // ---- Hip machines ----
  {
    id: "hip_abduction_machine", view: 10,
    props: [...hipMachine, ["pad", { at: { of: "kneeL", add: [0.07, 0, 0] }, size: [0.04, 0.14, 0.2] }], ["pad", { at: { of: "kneeR", add: [-0.07, 0, 0] }, size: [0.04, 0.14, 0.2] }]],
    a: { ...hipSeat, legs: { to: [0.15, 0.3, 0.6], pole: [0.15, 0.3, 1], flat: false } }, b: { ...hipSeat, legs: { to: [0.32, 0.3, 0.55], pole: [1, 0.3, 0.6], flat: false } },
  },
  {
    id: "hip_adduction_machine", view: 10,
    props: [...hipMachine, ["pad", { at: { of: "kneeL", add: [-0.07, 0, 0] }, size: [0.04, 0.14, 0.2] }], ["pad", { at: { of: "kneeR", add: [0.07, 0, 0] }, size: [0.04, 0.14, 0.2] }]],
    a: { ...hipSeat, legs: { to: [0.32, 0.3, 0.55], pole: [1, 0.3, 0.6], flat: false } }, b: { ...hipSeat, legs: { to: [0.15, 0.3, 0.6], pole: [0.15, 0.3, 1], flat: false } },
  },
];


/** Lying back in a leg press seat, feet on a sled that moves with them. */
function legPress(legs) {
  return { pelvis: { at: [0, 0.5, 0], turn: [-45, 0, 0] }, legs: { point: 0, ...legs }, arms: { at: [0.3, -0.2, 0.15], pole: [1, 0, -0.3] } };
}

/** Lying face up on the floor, knees bent, lifting the hips (b) until the body is straight from knees to shoulders. */
function bridge(arms = { at: [0.24, -0.2, 0.05], pole: [1, 0, 0] }) {
  const legs = { to: [0.16, 0.07, 0.72], pole: [0.2, 1, 0.3] };
  return {
    a: { pelvis: { at: [0, 0.12, 0.3], turn: [-90, 0, 0] }, head: [12, 0, 0], legs, arms },
    b: { pelvis: { at: [0, 0.33, 0.3], turn: [-112, 0, 0] }, head: [30, 0, 0], legs, arms },
  };
}

/** On a 45 degree back extension bench: bent over the pad (a), up to a straight line with the legs (b). */
function backExtension() {
  const arms = { armL: { at: [-0.08, 0.27, 0.17], pole: [0.3, -1, 0] }, armR: { at: [0.08, 0.25, 0.18], pole: [-0.3, -1, 0] } };
  const legs = (turn) => ({ flex: 45 - turn, abduct: 4, bend: 2, flat: false, point: 0 });
  return {
    a: { pelvis: { at: [0, 0.95, 0], turn: [105, 0, 0] }, head: [-10, 0, 0], legs: legs(105), ...arms },
    b: { pelvis: { at: [0, 0.95, 0], turn: [45, 0, 0] }, head: [-5, 0, 0], legs: legs(45), ...arms },
  };
}

/** Standing (a) and up on the toes (b). */
function calfRaise(arms) {
  return {
    a: { pelvis: { at: [0, STAND + 0.01, 0] }, legs: { to: [0.11, 0.07, 0], pole: [0, 0, 1] }, arms },
    b: { pelvis: { at: [0, STAND + 0.09, 0] }, legs: { to: [0.11, 0.15, 0], pole: [0, 0, 1], flat: false, point: 38 }, arms },
  };
}

/** Sitting with the feet flat (a), then the heels raised (b). */
function seatedCalf(arms) {
  return {
    a: { pelvis: { at: [0, BENCH + 0.1, 0] }, legs: { to: [0.15, 0.07, 0.42], pole: [0.2, 0.3, 1] }, arms },
    b: { pelvis: { at: [0, BENCH + 0.1, 0] }, legs: { to: [0.15, 0.15, 0.42], pole: [0.2, 0.3, 1], flat: false, point: 38 }, arms },
  };
}
