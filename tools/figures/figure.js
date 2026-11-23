// The mannequin that performs every exercise.
//
// A pose doesn't rotate bones one by one. It places the pelvis, bends the spine and head, and then
// says where each hand and foot should be. The elbows and knees are worked out from that (inverse
// kinematics), which keeps hands on a bar and feet on the floor without trial and error.

import * as THREE from "three";
import { toon, outlined, COLORS } from "./look.js";

const R = Math.PI / 180;
const UP = new THREE.Vector3(0, 1, 0);
const DOWN = new THREE.Vector3(0, -1, 0);

// Body measurements in metres, for a figure about 1.78 m tall.
export const BODY = {
  hipOffset: new THREE.Vector3(0.095, -0.06, 0), // From the pelvis centre to each hip joint.
  lumbar: new THREE.Vector3(0, 0.1, 0), // Where the spine bends, above the pelvis centre.
  shoulder: new THREE.Vector3(0.195, 0.355, -0.01), // From the lumbar joint, in the chest's frame.
  neck: new THREE.Vector3(0, 0.4, -0.005),
  upperArm: 0.29,
  forearm: 0.26,
  thigh: 0.44,
  shin: 0.43,
  ankleHeight: 0.07,
};

export const vec = (a) => (a instanceof THREE.Vector3 ? a.clone() : new THREE.Vector3(a[0], a[1], a[2]));

/** Pitch leans forward, yaw turns left, roll tips toward the figure's left. All in degrees. */
export function rotation([pitch = 0, yaw = 0, roll = 0] = []) {
  return new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch * R, yaw * R, -roll * R, "YXZ"));
}

/** Where the elbow or knee goes so that the limb ends at the target, bending toward the pole. */
function solveLimb(root, target, upper, lower, pole) {
  const toTarget = target.clone().sub(root);
  const reach = THREE.MathUtils.clamp(toTarget.length(), Math.abs(upper - lower) + 1e-3, upper + lower - 1e-4);
  const dir = toTarget.normalize();
  const end = root.clone().addScaledVector(dir, reach);
  const cos = (upper * upper + reach * reach - lower * lower) / (2 * upper * reach);
  const sin = Math.sqrt(Math.max(0, 1 - cos * cos));
  let side = pole.clone().addScaledVector(dir, -pole.dot(dir));
  if (side.lengthSq() < 1e-8) side = new THREE.Vector3(0, 0, 1).cross(dir);
  side.normalize();
  const middle = root.clone().addScaledVector(dir, upper * cos).addScaledVector(side, upper * sin);
  return { middle, end };
}

/** A limb's end from joint angles: flexion forward, abduction out to the side, then the middle joint's bend. */
function forwardLimb(root, frame, side, { flex = 0, abduct = 0, across = 0, bend = 0, twist = 0 }, upper, lower, bendsBack) {
  const q = frame.clone()
    .multiply(new THREE.Quaternion().setFromAxisAngle(UP, -side * across * R))
    .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), side * abduct * R))
    .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -flex * R));
  const upperDir = DOWN.clone().applyQuaternion(q);
  const bendQ = q.clone()
    .multiply(new THREE.Quaternion().setFromAxisAngle(UP, side * twist * R))
    .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), (bendsBack ? 1 : -1) * bend * R));
  const lowerDir = DOWN.clone().applyQuaternion(bendQ);
  const middle = root.clone().addScaledVector(upperDir, upper);
  return { middle, end: middle.clone().addScaledVector(lowerDir, lower) };
}

/**
 * Works out every joint's position for a pose.
 *
 * pose.pelvis: { at: [x, y, z], turn: [pitch, yaw, roll] }
 * pose.spine, pose.head: [pitch, yaw, roll] relative to the part below.
 * pose.shrug: how far the shoulders are raised, in metres.
 * pose.armL / armR / legL / legR: either { to: [x, y, z], pole: [x, y, z] } to reach a point,
 * or { at: [x, y, z], pole } to reach a point that moves with the chest (arms only),
 * or joint angles { flex, abduct, across, bend, twist }. An arm can also bend its wrist by wrist degrees. pose.arms and pose.legs set both sides at
 * once, mirroring x for the right side.
 */
export function skeleton(pose) {
  const pelvisQ = rotation(pose.pelvis.turn);
  const pelvis = vec(pose.pelvis.at);
  const lumbar = pelvis.clone().add(BODY.lumbar.clone().applyQuaternion(pelvisQ));
  const chestQ = pelvisQ.clone().multiply(rotation(pose.spine));
  const neck = lumbar.clone().add(BODY.neck.clone().applyQuaternion(chestQ));
  const headQ = chestQ.clone().multiply(rotation(pose.head));
  const head = neck.clone().add(new THREE.Vector3(0, 0.13, 0.015).applyQuaternion(headQ));
  const forward = new THREE.Vector3(0, 0, 1).applyQuaternion(pelvisQ);
  const j = { pelvis, pelvisQ, lumbar, chestQ, neck, head, headQ, forward };

  for (const [name, side] of [["L", 1], ["R", -1]]) {
    const mirror = (spec) => {
      if (!spec) return spec;
      const out = { ...spec };
      if (spec.to && side < 0) out.to = [-spec.to[0], spec.to[1], spec.to[2]];
      if (spec.at && side < 0) out.at = [-spec.at[0], spec.at[1], spec.at[2]];
      if (spec.pole && side < 0) out.pole = [-spec.pole[0], spec.pole[1], spec.pole[2]];
      return out;
    };
    const arm = pose["arm" + name] ?? mirror(pose.arms) ?? {};
    const leg = pose["leg" + name] ?? mirror(pose.legs) ?? {};

    const shrug = pose.shrug ?? 0; // Raises the shoulders, in metres.
    const shoulder = lumbar.clone().add(new THREE.Vector3(side * BODY.shoulder.x, BODY.shoulder.y + shrug, BODY.shoulder.z).applyQuaternion(chestQ));
    if (arm.at) arm.to = lumbar.clone().add(vec(arm.at).applyQuaternion(chestQ)); // Relative to the chest.
    const a = arm.to
      ? solveLimb(shoulder, vec(arm.to), BODY.upperArm, BODY.forearm, vec(arm.pole ?? [side * 0.3, -0.2, -1]))
      : forwardLimb(shoulder, chestQ, side, arm, BODY.upperArm, BODY.forearm, false);
    j["shoulder" + name] = shoulder;
    j["elbow" + name] = a.middle;
    j["wrist" + name] = a.end;
    // The hand continues the forearm, unless the wrist is bent: positive bends it the way the elbow bends.
    const foreDir = a.end.clone().sub(a.middle).normalize();
    if (arm.wrist) {
      let axis = new THREE.Vector3().crossVectors(a.middle.clone().sub(shoulder), foreDir);
      if (axis.lengthSq() < 1e-6) axis = new THREE.Vector3(side, 0, 0).applyQuaternion(chestQ);
      foreDir.applyAxisAngle(axis.normalize(), arm.wrist * R);
    }
    j["hand" + name] = a.end.clone().addScaledVector(foreDir, 0.06);

    const hip = pelvis.clone().add(new THREE.Vector3(side * BODY.hipOffset.x, BODY.hipOffset.y, BODY.hipOffset.z).applyQuaternion(pelvisQ));
    const l = leg.to
      ? solveLimb(hip, vec(leg.to), BODY.thigh, BODY.shin, vec(leg.pole ?? [side * 0.15, 0, 1]))
      : forwardLimb(hip, pelvisQ, side, leg, BODY.thigh, BODY.shin, true);
    j["hip" + name] = hip;
    j["knee" + name] = l.middle;
    j["ankle" + name] = l.end;
    j["footFlat" + name] = leg.flat ?? l.end.y < BODY.ankleHeight + 0.04;
    j["toePoint" + name] = leg.point ?? 0;
  }
  return j;
}

/**
 * Blends two poses. Every number is blended. Something only one pose has is kept as it is, except
 * a number, which blends from or to 0, such as a shrug that only the end pose has, and a body
 * angle (turn, spine or head), which blends from or to upright.
 */
const ANGLES = new Set(["turn", "spine", "head"]);

export function blend(a, b, k) {
  if (typeof a === "number" || typeof b === "number") return (a ?? 0) + ((b ?? 0) - (a ?? 0)) * k;
  if (Array.isArray(a) && Array.isArray(b)) return a.map((v, i) => blend(v, b[i], k));
  if (a && b && typeof a === "object" && typeof b === "object" && !Array.isArray(a)) {
    const out = {};
    for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
      if (ANGLES.has(key) && (!(key in a) || !(key in b))) { // A missing angle means upright.
        out[key] = blend(a[key] ?? [0, 0, 0], b[key] ?? [0, 0, 0], k);
        continue;
      }
      if (!(key in b) && typeof a[key] !== "number") out[key] = a[key];
      else if (!(key in a) && typeof b[key] !== "number") out[key] = b[key];
      else out[key] = blend(a[key], b[key], k);
    }
    return out;
  }
  return a ?? b;
}

// ---- The figure's meshes ----

/** A rounded, tapering limb from a list of radii, running from y = 0 down to y = -length. */
function limbGeometry(length, radii) {
  const points = [];
  const n = radii.length - 1;
  const first = radii[0], last = radii[n];
  for (let i = 0; i <= 6; i++) { // Rounded top.
    const a = (i / 6) * (Math.PI / 2);
    points.push(new THREE.Vector2(first * Math.sin(a), first * Math.cos(a)));
  }
  radii.forEach((r, i) => points.push(new THREE.Vector2(r, -(i / n) * length)));
  for (let i = 1; i <= 6; i++) { // Rounded bottom.
    const a = (i / 6) * (Math.PI / 2);
    points.push(new THREE.Vector2(last * Math.cos(a), -length - last * Math.sin(a)));
  }
  points.reverse(); // Lathe wants the profile from bottom to top to face outward.
  return new THREE.LatheGeometry(points, 28);
}

function ellipsoid(rx, ry, rz) {
  const g = new THREE.SphereGeometry(1, 32, 22);
  g.scale(rx, ry, rz);
  return g;
}

/** Puts a part that runs along -y so that it spans from a to b. */
function span(mesh, a, b) {
  mesh.position.copy(a);
  mesh.quaternion.setFromUnitVectors(DOWN, b.clone().sub(a).normalize());
}

function basis(mesh, origin, x, y, z) {
  mesh.position.copy(origin);
  mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
}

export class Figure {
  constructor(scene) {
    const skin = toon(COLORS.skin);
    const shorts = toon(COLORS.shorts);
    const shoe = toon(COLORS.shoe);
    const add = (geometry, material) => {
      const m = outlined(geometry, material);
      scene.add(m);
      return m;
    };
    this.parts = {
      pelvis: add(ellipsoid(0.168, 0.13, 0.122), shorts),
      waist: add(limbGeometry(0.2, [0.135, 0.128, 0.132]).scale(1, 1, 0.78), skin),
      chest: add(ellipsoid(0.175, 0.2, 0.118), skin),
      neck: add(limbGeometry(0.1, [0.052, 0.05]), skin),
      head: add(ellipsoid(0.094, 0.115, 0.104), skin),
    };
    for (const s of ["L", "R"]) {
      this.parts["delt" + s] = add(ellipsoid(0.068, 0.072, 0.07), skin);
      this.parts["upperArm" + s] = add(limbGeometry(BODY.upperArm, [0.058, 0.054, 0.053, 0.047, 0.04]), skin);
      this.parts["forearm" + s] = add(limbGeometry(BODY.forearm, [0.042, 0.046, 0.04, 0.032, 0.027]), skin);
      this.parts["hand" + s] = add(ellipsoid(0.04, 0.052, 0.034), skin);
      this.parts["thigh" + s] = add(limbGeometry(BODY.thigh, [0.088, 0.084, 0.074, 0.064, 0.052]), skin);
      this.parts["shorts" + s] = add(limbGeometry(0.2, [0.096, 0.094, 0.09]), shorts);
      this.parts["shin" + s] = add(limbGeometry(BODY.shin, [0.054, 0.06, 0.052, 0.042, 0.034]), skin);
      this.parts["foot" + s] = add(this.footGeometry(), shoe);
    }
  }

  footGeometry() {
    const g = new THREE.CapsuleGeometry(0.045, 0.17, 8, 20);
    g.rotateX(Math.PI / 2); // Lengthwise along z.
    g.scale(1, 0.75, 1);
    g.translate(0, -0.035, 0.055);
    return g;
  }

  update(j) {
    const p = this.parts;
    p.pelvis.position.copy(j.pelvis);
    p.pelvis.quaternion.copy(j.pelvisQ);
    p.waist.position.copy(j.lumbar).add(new THREE.Vector3(0, 0.13, -0.005).applyQuaternion(j.chestQ));
    p.waist.quaternion.copy(j.chestQ);
    p.chest.position.copy(j.lumbar).add(new THREE.Vector3(0, 0.25, 0).applyQuaternion(j.chestQ));
    p.chest.quaternion.copy(j.chestQ);
    span(p.neck, j.head, j.neck);
    p.head.position.copy(j.head);
    p.head.quaternion.copy(j.headQ);

    for (const s of ["L", "R"]) {
      p["delt" + s].position.copy(j["shoulder" + s]);
      p["delt" + s].quaternion.copy(j.chestQ);
      span(p["upperArm" + s], j["shoulder" + s], j["elbow" + s]);
      span(p["forearm" + s], j["elbow" + s], j["wrist" + s]);
      const fist = j["hand" + s].clone();
      span(p["hand" + s], fist, fist.clone().add(j["hand" + s].clone().sub(j["wrist" + s])));
      p["hand" + s].position.copy(fist);
      span(p["thigh" + s], j["hip" + s], j["knee" + s]);
      span(p["shorts" + s], j["hip" + s], j["knee" + s]);
      span(p["shin" + s], j["knee" + s], j["ankle" + s]);
      this.placeFoot(p["foot" + s], j, s);
    }
  }

  placeFoot(mesh, j, s) {
    const ankle = j["ankle" + s];
    const shinUp = j["knee" + s].clone().sub(ankle).normalize();
    const flatForward = j.forward.clone().setY(0);
    let z, y;
    if (j["footFlat" + s] && flatForward.lengthSq() > 1e-4) {
      z = flatForward.normalize();
      y = UP.clone();
    } else {
      // Off the floor, the foot sits at a right angle to the shin, pointed by toePoint degrees.
      z = j.forward.clone().addScaledVector(shinUp, -j.forward.dot(shinUp));
      if (z.lengthSq() < 1e-4) z = new THREE.Vector3(0, 0, 1);
      z.normalize();
      const axis = new THREE.Vector3().crossVectors(shinUp, z).normalize();
      z.applyAxisAngle(axis, j["toePoint" + s] * R);
      y = shinUp.clone().addScaledVector(z, -shinUp.dot(z)).normalize();
    }
    const x = new THREE.Vector3().crossVectors(y, z).normalize();
    basis(mesh, ankle, x, y, z);
  }
}
