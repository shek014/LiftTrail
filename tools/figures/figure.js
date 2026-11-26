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
    // A muscular build: a broad chest and back over a narrower waist, with chest, trapezius and
    // shoulder muscles added as separate shapes so the lines between them show in the ink style.
    this.parts = {
      pelvis: add(ellipsoid(0.17, 0.12, 0.115), shorts),
      waist: add(limbGeometry(0.2, [0.14, 0.135, 0.145]).scale(1, 1, 0.78), skin),
      chest: add(ellipsoid(0.185, 0.2, 0.125), skin),
      traps: add(ellipsoid(0.13, 0.07, 0.075), skin),
      neck: add(limbGeometry(0.1, [0.066, 0.062]), skin),
      // A plain head with no face: a rounded skull, a jaw and ears.
      head: add(ellipsoid(0.088, 0.1, 0.098), skin),
      jaw: add(ellipsoid(0.07, 0.072, 0.078), skin),
      earL: add(ellipsoid(0.014, 0.03, 0.022), skin),
      earR: add(ellipsoid(0.014, 0.03, 0.022), skin),
    };
    for (const s of ["L", "R"]) {
      this.parts["pec" + s] = add(ellipsoid(0.095, 0.065, 0.045), skin);
      this.parts["lat" + s] = add(ellipsoid(0.08, 0.15, 0.075), skin);
      this.parts["delt" + s] = add(ellipsoid(0.08, 0.088, 0.084), skin);
      this.parts["upperArm" + s] = add(limbGeometry(BODY.upperArm, [0.07, 0.078, 0.074, 0.06, 0.046]), skin);
      this.parts["forearm" + s] = add(limbGeometry(BODY.forearm, [0.056, 0.066, 0.056, 0.042, 0.031]), skin);
      this.parts["hand" + s] = add(ellipsoid(0.05, 0.054, 0.044), skin); // A closed fist.
      this.parts["thumb" + s] = add(ellipsoid(0.017, 0.036, 0.019), skin);
      this.parts["thigh" + s] = add(limbGeometry(BODY.thigh, [0.11, 0.112, 0.1, 0.082, 0.06]), skin);
      this.parts["shorts" + s] = add(limbGeometry(0.19, [0.12, 0.12, 0.114]), shorts);
      this.parts["shin" + s] = add(limbGeometry(BODY.shin, [0.064, 0.078, 0.068, 0.05, 0.039]), skin);
      this.parts["foot" + s] = add(this.footGeometry(), shoe);
      // Muscles laid over the limbs. They add shape, and in the ink style the creases where they
      // meet the limb are drawn as lines, like the muscle lines in an anatomy drawing.
      this.parts["biceps" + s] = add(ellipsoid(0.045, 0.09, 0.04), skin);
      this.parts["triceps" + s] = add(ellipsoid(0.048, 0.1, 0.038), skin);
      this.parts["forearmMuscle" + s] = add(ellipsoid(0.042, 0.085, 0.04), skin);
      this.parts["quadOuter" + s] = add(ellipsoid(0.06, 0.16, 0.036), skin);
      this.parts["quadInner" + s] = add(ellipsoid(0.044, 0.08, 0.026), skin);
      this.parts["calfOuter" + s] = add(ellipsoid(0.044, 0.1, 0.046), skin);
      this.parts["calfInner" + s] = add(ellipsoid(0.046, 0.105, 0.048), skin);
    }
    // Six ab muscles in three rows, on the front of the waist.
    this.abs = [];
    for (let i = 0; i < 6; i++) this.abs.push(add(ellipsoid(0.04, 0.031, 0.015), skin));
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
    const onChest = (mesh, x, y, z) => {
      mesh.position.copy(j.lumbar).add(new THREE.Vector3(x, y, z).applyQuaternion(j.chestQ));
      mesh.quaternion.copy(j.chestQ);
    };
    onChest(p.traps, 0, 0.365, -0.03);
    onChest(p.pecL, 0.075, 0.3, 0.088);
    onChest(p.pecR, -0.075, 0.3, 0.088);
    onChest(p.latL, 0.125, 0.2, -0.03);
    onChest(p.latR, -0.125, 0.2, -0.03);
    // Rows from the top: height above the lumbar joint, and how far forward, so each sits just
    // proud of the chest or waist behind it.
    [[0.21, 0.115], [0.15, 0.106], [0.095, 0.099]].forEach(([y, z], row) => {
      onChest(this.abs[row * 2], 0.04, y, z);
      onChest(this.abs[row * 2 + 1], -0.04, y, z);
    });
    span(p.neck, j.head, j.neck);
    const onHead = (mesh, x, y, z) => {
      mesh.position.copy(j.head).add(new THREE.Vector3(x, y, z).applyQuaternion(j.headQ));
      mesh.quaternion.copy(j.headQ);
    };
    onHead(p.head, 0, 0.02, -0.008);
    onHead(p.jaw, 0, -0.042, 0.018);
    onHead(p.earL, 0.084, -0.008, -0.018);
    onHead(p.earR, -0.084, -0.008, -0.018);

    for (const s of ["L", "R"]) {
      p["delt" + s].position.copy(j["shoulder" + s]);
      p["delt" + s].quaternion.copy(j.chestQ);
      span(p["upperArm" + s], j["shoulder" + s], j["elbow" + s]);
      span(p["forearm" + s], j["elbow" + s], j["wrist" + s]);
      const fist = j["hand" + s].clone();
      span(p["hand" + s], fist, fist.clone().add(j["hand" + s].clone().sub(j["wrist" + s])));
      p["hand" + s].position.copy(fist);
      this.placeArmMuscles(j, s);
      span(p["thigh" + s], j["hip" + s], j["knee" + s]);
      span(p["shorts" + s], j["hip" + s], j["knee" + s]);
      span(p["shin" + s], j["knee" + s], j["ankle" + s]);
      this.placeFoot(p["foot" + s], j, s);
      this.placeLegMuscles(j, s);
    }
  }

  /**
   * Puts a muscle on a limb from a to b: t of the way along it, forward of the limb's centre by
   * out, and sideways (away from the body) by aside. front is the way the limb's front faces.
   */
  onLimb(mesh, a, b, t, front, out, aside, away) {
    const y = b.clone().sub(a).normalize();
    const z = front.clone().addScaledVector(y, -front.dot(y)).normalize();
    let x = new THREE.Vector3().crossVectors(y, z);
    if (x.dot(away) < 0) x.negate();
    const at = a.clone().lerp(b, t).addScaledVector(z, out).addScaledVector(x, aside);
    basis(mesh, at, x, y, new THREE.Vector3().crossVectors(x, y));
  }

  /** Which way the front of a limb faces: the body's front, swung round as far as the limb is. */
  static limbFront(rest, bodyFront, dir) {
    return bodyFront.clone().applyQuaternion(new THREE.Quaternion().setFromUnitVectors(rest, dir));
  }

  placeArmMuscles(j, s) {
    const p = this.parts;
    const shoulder = j["shoulder" + s], elbow = j["elbow" + s], wrist = j["wrist" + s];
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(j.chestQ);
    const forward = new THREE.Vector3(0, 0, 1).applyQuaternion(j.chestQ);
    const dir = elbow.clone().sub(shoulder).normalize();
    // Straight overhead the swing is ambiguous, so the body's front is used instead.
    let front = dir.dot(up) > 0.5 ? forward.clone() : Figure.limbFront(up.clone().negate(), forward, dir);
    front.addScaledVector(dir, -front.dot(dir)).normalize();
    // A bent elbow says exactly where the front is: the forearm folds toward the biceps.
    const fold = wrist.clone().sub(elbow);
    fold.addScaledVector(dir, -fold.dot(dir));
    const w = Math.min(1, fold.length() / 0.1);
    if (w > 0) front.multiplyScalar(1 - w).addScaledVector(fold.normalize(), w).normalize();
    const away = shoulder.clone().sub(j.lumbar);
    this.onLimb(p["biceps" + s], shoulder, elbow, 0.58, front, 0.044, 0, away);
    this.onLimb(p["triceps" + s], shoulder, elbow, 0.42, front.clone().negate(), 0.042, 0, away);
    this.onLimb(p["forearmMuscle" + s], elbow, wrist, 0.26, front, 0.026, 0.02, away);
    // The thumb wraps round the front of the fist, on the same side as the biceps.
    this.onLimb(p["thumb" + s], wrist, j["hand" + s], 0.75, front, 0.038, 0.012, away);
  }

  placeLegMuscles(j, s) {
    const p = this.parts;
    const hip = j["hip" + s], knee = j["knee" + s], ankle = j["ankle" + s];
    const down = new THREE.Vector3(0, -1, 0).applyQuaternion(j.pelvisQ);
    const forward = j.forward;
    const away = hip.clone().sub(j.pelvis);
    const thighFront = Figure.limbFront(down, forward, knee.clone().sub(hip).normalize());
    this.onLimb(p["quadOuter" + s], hip, knee, 0.56, thighFront, 0.052, 0.022, away);
    this.onLimb(p["quadInner" + s], hip, knee, 0.74, thighFront, 0.04, -0.036, away);
    const shinBack = Figure.limbFront(down, forward.clone().negate(), ankle.clone().sub(knee).normalize());
    this.onLimb(p["calfOuter" + s], knee, ankle, 0.3, shinBack, 0.036, 0.024, away);
    this.onLimb(p["calfInner" + s], knee, ankle, 0.32, shinBack, 0.038, -0.024, away);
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
