// Each exercise is two poses, the start (a) and the end (b) of a repetition, plus its equipment and the
// angle to film it from. Positions are in metres: the figure stands over the origin, facing +z,
// with +x on its left. See figure.js for how a pose is described.
//
// view: the camera's angle around the figure in degrees, 0 from the front and 90 from its left side.

import { PULLS } from "./groups/pulls.js";
import { PUSH } from "./groups/push.js";
import { ARMS } from "./groups/arms.js";
import { LEGS } from "./groups/legs.js";
import { CORE } from "./groups/core.js";

const STAND = 0.985; // Pelvis height when standing with soft knees.
const feet = (width = 0.11, z = 0) => ({ to: [width, 0.07, z] });

export const SAMPLES = [
  {
    id: "kettlebell_curl",
    view: 65,
    props: [["kettlebell", { hand: "L" }], ["kettlebell", { hand: "R" }]],
    a: { pelvis: { at: [0, STAND, 0] }, legs: feet(), arms: { flex: 3, abduct: 8, bend: 6 } },
    b: { pelvis: { at: [0, STAND, 0] }, legs: feet(), arms: { flex: 8, abduct: 8, bend: 138 } },
  },
  {
    id: "goblet_squat",
    view: 50,
    props: [["kettlebell", { hold: "chest" }]],
    a: {
      pelvis: { at: [0, STAND - 0.01, 0], turn: [3, 0, 0] },
      legs: { to: [0.17, 0.07, 0.02], pole: [0.5, 0, 1] },
      arms: { at: [0.06, 0.24, 0.22], pole: [0.3, -1, 0] },
    },
    b: {
      pelvis: { at: [0, 0.58, -0.2], turn: [28, 0, 0] },
      spine: [6, 0, 0],
      head: [-20, 0, 0],
      legs: { to: [0.17, 0.07, 0.02], pole: [0.5, 0, 1] },
      arms: { at: [0.06, 0.24, 0.22], pole: [0.3, -1, 0] },
    },
  },
  {
    id: "face_pull",
    view: 60,
    props: [["cable", { at: [0, 0, 1.3], height: 1.72, handle: "rope" }]],
    a: {
      pelvis: { at: [0, STAND, -0.05], turn: [-3, 0, 0] },
      legs: feet(0.13),
      arms: { to: [0.08, 1.52, 0.62], pole: [1, 0, 0] },
    },
    b: {
      pelvis: { at: [0, STAND, -0.05], turn: [-3, 0, 0] },
      legs: feet(0.13),
      arms: { to: [0.21, 1.62, 0.08], pole: [1, 0.4, -0.6] },
    },
  },
  {
    id: "band_pull_apart",
    view: 20,
    props: [["band", { from: "handL", to: "handR" }]],
    a: { pelvis: { at: [0, STAND, 0] }, legs: feet(0.12), arms: { to: [0.2, 1.36, 0.56], pole: [1, 0, 0] } },
    b: { pelvis: { at: [0, STAND, 0] }, legs: feet(0.12), arms: { to: [0.74, 1.38, 0.06], pole: [0, 0.2, -1] } },
  },
  {
    id: "barbell_hip_thrust",
    view: 55,
    props: [["bench", { at: [0, 0, -0.68], yaw: 90 }], ["barbell", {}]],
    a: {
      pelvis: { at: [0, 0.3, -0.12], turn: [-58, 0, 0] },
      head: [22, 0, 0],
      legs: { to: [0.17, 0.07, 0.42], pole: [0.2, 0.3, 1] },
      arms: { at: [0.27, -0.12, 0.2], pole: [1, 0.5, 0] },
    },
    b: {
      pelvis: { at: [0, 0.56, -0.05], turn: [-86, 0, 0] },
      head: [40, 0, 0],
      legs: { to: [0.17, 0.07, 0.42], pole: [0.2, 0.3, 1] },
      arms: { at: [0.27, -0.12, 0.2], pole: [1, 0.5, 0] },
    },
  },
  {
    id: "landmine_press",
    view: 65,
    props: [["landmine", { pivot: [0, 0.05, 1.55] }]],
    a: {
      pelvis: { at: [0, STAND, 0], turn: [6, 0, 0] },
      legs: { to: [0.13, 0.07, 0.02] },
      arms: { to: [0.035, 1.38, 0.24], pole: [0.4, -1, 0] },
    },
    b: {
      pelvis: { at: [0, STAND, 0.02], turn: [8, 0, 0] },
      legs: { to: [0.13, 0.07, 0.02] },
      arms: { to: [0.035, 1.66, 0.64], pole: [0.4, -1, 0] },
    },
  },
  {
    id: "hanging_leg_raise",
    view: 55,
    props: [["pullUpBar", { height: 2.25 }]],
    floor: false,
    a: {
      pelvis: { at: [0, 1.17, 0] },
      arms: { to: [0.24, 2.25, 0], pole: [1, 0, 0] },
      legs: { flex: 2, abduct: 3, bend: 4, flat: false, point: 25 },
    },
    b: {
      pelvis: { at: [0, 1.2, 0.04], turn: [-18, 0, 0] },
      arms: { to: [0.24, 2.25, 0], pole: [1, 0, 0] },
      legs: { flex: 92, abduct: 3, bend: 4, flat: false, point: 25 },
    },
  },
  {
    id: "barbell_row",
    view: 72,
    props: [["barbell", {}]],
    a: {
      pelvis: { at: [0, 0.93, -0.12], turn: [62, 0, 0] },
      head: [-30, 0, 0],
      legs: { to: [0.14, 0.07, 0.04], pole: [0.2, 0, 1] },
      arms: { to: [0.25, 0.56, 0.32], pole: [0.2, 0, -1] },
    },
    b: {
      pelvis: { at: [0, 0.93, -0.12], turn: [62, 0, 0] },
      head: [-30, 0, 0],
      legs: { to: [0.14, 0.07, 0.04], pole: [0.2, 0, 1] },
      arms: { to: [0.25, 0.9, 0.18], pole: [0.3, 0.6, -1] },
    },
  },
];

export const EXERCISES = [...SAMPLES, ...PULLS, ...PUSH, ...ARMS, ...LEGS, ...CORE];
