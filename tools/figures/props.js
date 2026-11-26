// The equipment. Each prop is built once and then follows the figure's hands or feet every frame.
//
// A prop is { update(joints) }. Anything placed in the room, like a bench, takes positions in metres
// with the figure standing over the origin and facing +z.

import * as THREE from "three";
import { toon, outlined, COLORS } from "./look.js";
import { vec } from "./figure.js";

const X = new THREE.Vector3(1, 0, 0);
const Y = new THREE.Vector3(0, 1, 0);

function along(mesh, axis, from, to) {
  const d = to.clone().sub(from);
  mesh.position.copy(from).addScaledVector(d, 0.5);
  mesh.quaternion.setFromUnitVectors(axis, d.normalize());
}

function rod(radius, length, color) {
  return outlined(new THREE.CylinderGeometry(radius, radius, length, 18), toon(color));
}

function box(w, h, d, color, radius = 0.02) {
  return outlined(roundedBox(w, h, d, radius), toon(color));
}

function roundedBox(w, h, d, r) {
  const shape = new THREE.Shape();
  const x = -w / 2, y = -d / 2;
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y); shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + d - r); shape.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  shape.lineTo(x + r, y + d); shape.quadraticCurveTo(x, y + d, x, y + d - r);
  shape.lineTo(x, y + r); shape.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(shape, { depth: h - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: 0, bevelSegments: 3, curveSegments: 4 });
  g.rotateX(Math.PI / 2);
  g.translate(0, h / 2 - r, 0);
  return g;
}

/**
 * A point on the figure, such as "handL", the middle of both hands as "hands", a fixed point in the
 * room as [x, y, z], or { of, add } for a point on the figure moved by [x, y, z]. With frame: "chest"
 * or "pelvis", the move turns with that part of the body.
 */
export function point(j, where) {
  if (where === "hands") return j.handL.clone().add(j.handR).multiplyScalar(0.5);
  if (where === "feet") return j.ankleL.clone().add(j.ankleR).multiplyScalar(0.5);
  if (where === "shoulders") return j.shoulderL.clone().add(j.shoulderR).multiplyScalar(0.5);
  if (typeof where === "string") return j[where].clone();
  if (Array.isArray(where)) return vec(where);
  const add = vec(where.add ?? [0, 0, 0]);
  if (where.frame === "chest") add.applyQuaternion(j.chestQ);
  if (where.frame === "pelvis") add.applyQuaternion(j.pelvisQ);
  return point(j, where.of).add(add);
}

/** The direction from the wrist to the fist, for props that hang from the hand. */
const gripDir = (j, s) => j["hand" + s].clone().sub(j["wrist" + s]).normalize();

// ---- Free weights ----

function kettlebellMesh(scene, scale = 1) {
  const g = new THREE.Group();
  const bell = outlined(new THREE.SphereGeometry(0.085 * scale, 28, 20), toon(COLORS.iron));
  bell.scale.y = 0.92;
  g.add(bell);
  const handle = outlined(new THREE.TorusGeometry(0.058 * scale, 0.013 * scale, 10, 28, Math.PI), toon(COLORS.iron));
  handle.position.y = 0.06 * scale;
  g.add(handle);
  scene.add(g);
  return g;
}

export const PROPS = {
  /** A kettlebell in one hand, hanging under it, or held by the horns in front of the chest with hold: "chest". */
  kettlebell(scene, { hand = "L", hold = "hang", scale = 1 } = {}) {
    const g = kettlebellMesh(scene, scale);
    return {
      update(j) {
        if (hold === "both") { // Both hands on the handle, the bell hanging below.
          g.position.copy(point(j, "hands")).add(new THREE.Vector3(0, -0.1 * scale, 0));
          g.quaternion.identity();
        } else if (hold === "swing") { // Both hands on the handle, the bell following the arms.
          const fore = j.handL.clone().add(j.handR).sub(j.wristL).sub(j.wristR).normalize();
          g.position.copy(point(j, "hands")).addScaledVector(fore, 0.1 * scale);
          g.quaternion.setFromUnitVectors(Y, fore.negate());
        } else if (hold === "chest") {
          const mid = point(j, "hands");
          g.position.copy(mid).add(new THREE.Vector3(0, -0.09, 0.035));
          g.quaternion.identity();
        } else if (hold === "rack") { // Resting on the back of the forearm.
          g.position.copy(j["hand" + hand]).add(j["hand" + hand].clone().sub(j["elbow" + hand]).normalize().multiplyScalar(-0.02)).add(new THREE.Vector3(0, -0.02, -0.07));
          g.quaternion.setFromUnitVectors(Y, gripDir(j, hand).negate());
        } else {
          g.position.copy(j["hand" + hand]).add(new THREE.Vector3(0, -0.1 * scale, 0));
          g.quaternion.identity();
        }
      },
    };
  },

  /** A dumbbell in one hand. grip "neutral" points the handle forward, "across" points it sideways. */
  dumbbell(scene, { hand = "L", grip = "across", hold, at } = {}) {
    const g = new THREE.Group();
    g.add(rod(0.016, 0.2, COLORS.iron));
    for (const s of [-1, 1]) {
      const head = outlined(new THREE.CylinderGeometry(0.055, 0.055, 0.06, 6), toon(COLORS.iron));
      head.position.y = s * 0.11;
      g.add(head);
    }
    scene.add(g);
    return {
      update(j) {
        if (at) { // Resting at a point, handle across, such as on the hips or between the feet.
          g.position.copy(point(j, at));
          g.quaternion.setFromUnitVectors(Y, X);
          return;
        }
        if (hold === "end") { // Held upright by one end, against the chest, as in a goblet squat.
          g.position.copy(point(j, "hands")).add(new THREE.Vector3(0, -0.06, 0.03));
          g.quaternion.identity();
          return;
        }
        g.position.copy(j["hand" + hand]);
        const fore = gripDir(j, hand);
        const side = new THREE.Vector3(hand === "L" ? 1 : -1, 0, 0);
        let axis = grip === "neutral" ? j.forward.clone() : side;
        axis.addScaledVector(fore, -axis.dot(fore)).normalize();
        g.quaternion.setFromUnitVectors(Y, axis);
      },
    };
  },

  /** A small handle across the fist, for cables and machines. */
  grip(scene, { hand = "L", length = 0.14 } = {}) {
    const g = rod(0.014, length, COLORS.steel);
    scene.add(g);
    return {
      update(j) {
        g.position.copy(j["hand" + hand]);
        const fore = gripDir(j, hand);
        const across = new THREE.Vector3(1, 0, 0).applyQuaternion(j.chestQ);
        across.addScaledVector(fore, -across.dot(fore)).normalize();
        g.quaternion.setFromUnitVectors(Y, across);
      },
    };
  },

  /** A weight plate held at or hung from a point. facing: "forward" stands it up facing the figure's front, "up" lays it flat. */
  plate(scene, { at = "hands", radius = 0.16, facing = "forward", frame = "chest" } = {}) {
    const g = outlined(new THREE.CylinderGeometry(radius, radius, 0.035, 36), toon(COLORS.iron));
    const hole = outlined(new THREE.CylinderGeometry(0.03, 0.03, 0.04, 16), toon(COLORS.steel));
    g.add(hole);
    scene.add(g);
    return {
      update(j) {
        g.position.copy(point(j, at));
        const q = frame === "pelvis" ? j.pelvisQ : j.chestQ;
        const axis = facing === "up" ? Y.clone().applyQuaternion(q) : new THREE.Vector3(0, 0, 1).applyQuaternion(q);
        g.quaternion.setFromUnitVectors(Y, axis);
      },
    };
  },

  /** A plate hanging from a dip belt around the hips. */
  dipBelt(scene) {
    const plate = PROPS.plate(scene, { at: { of: "pelvis", add: [0, -0.32, 0.12] }, radius: 0.14 });
    const chain = rod(0.006, 1, COLORS.outline);
    scene.add(chain);
    return {
      update(j) {
        plate.update(j);
        for (const s of [1, -1]) {
          const a = j.pelvis.clone().add(new THREE.Vector3(s * 0.15, 0, 0.02).applyQuaternion(j.pelvisQ));
          const b = point(j, { of: "pelvis", add: [0, -0.2, 0.12] });
          if (s === 1) { along(chain, Y, a, b); chain.scale.y = a.distanceTo(b); }
        }
      },
    };
  },

  /** A hexagonal trap bar around the figure, held at its sides. */
  trapBar(scene, { plates = 0.225 } = {}) {
    const g = new THREE.Group();
    const r = 0.34;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6, b = ((i + 1) / 6) * Math.PI * 2 + Math.PI / 6;
      const side = rod(0.016, 1, COLORS.steel);
      along(side, Y, new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r), new THREE.Vector3(Math.cos(b) * r, 0, Math.sin(b) * r));
      side.scale.y = r;
      g.add(side);
    }
    for (const s of [-1, 1]) {
      const sleeve = rod(0.025, 0.4, COLORS.steel);
      sleeve.rotation.z = Math.PI / 2;
      sleeve.position.x = s * (r + 0.2);
      const plate = outlined(new THREE.CylinderGeometry(plates, plates, 0.05, 40), toon(COLORS.iron));
      plate.rotation.z = Math.PI / 2;
      plate.position.x = s * (r + 0.12);
      g.add(sleeve, plate);
    }
    scene.add(g);
    return { update(j) { g.position.copy(point(j, "hands")); } };
  },

  /** A Smith machine: a bar that runs up and down between two rails. */
  smith(scene, { at = "hands", lift = 0 } = {}) {
    const bar = PROPS.barbell(scene, { at, lift, plates: 0.2, length: 1.9 });
    const rails = [];
    for (const s of [-1, 1]) {
      const rail = box(0.05, 2.2, 0.05, COLORS.frame, 0.01);
      rail.position.set(s * 0.88, 1.1, 0);
      scene.add(rail);
      rails.push(rail);
    }
    let z = null;
    return {
      update(j) {
        bar.update(j);
        z ??= point(j, at).z;
        rails.forEach((r) => { r.position.z = z; });
      },
    };
  },

  /** An ab wheel under the hands. */
  abWheel(scene) {
    const g = new THREE.Group();
    const wheel = outlined(new THREE.CylinderGeometry(0.1, 0.1, 0.06, 32), toon(COLORS.iron));
    wheel.rotation.z = Math.PI / 2;
    const axle = rod(0.012, 0.32, COLORS.steel);
    axle.rotation.z = Math.PI / 2;
    g.add(wheel, axle);
    scene.add(g);
    return { update(j) { g.position.copy(point(j, "hands")).setY(0.1); } };
  },

  /** A pad, seat or block that moves with a point on the figure, such as a leg press sled under the feet. */
  pad(scene, { at, size = [0.4, 0.06, 0.4], turn = [0, 0, 0], color = COLORS.pad }) {
    const b = box(size[0], size[1], size[2], color, 0.02);
    b.rotation.set((turn[0] * Math.PI) / 180, (turn[1] * Math.PI) / 180, (turn[2] * Math.PI) / 180);
    scene.add(b);
    return { update(j) { b.position.copy(point(j, at)); } };
  },

  /** A bar held in both hands, or resting at a point on the body with at: "neck" etc. */
  barbell(scene, { length = 2.0, plates = 0.225, at = "hands", lift = 0, ez = false, sleeve = true } = {}) {
    const g = new THREE.Group();
    const bar = rod(0.014, length, COLORS.steel);
    g.add(bar);
    if (plates) {
      for (const s of [-1, 1]) {
        const plate = outlined(new THREE.CylinderGeometry(plates, plates, 0.05, 40), toon(COLORS.iron));
        plate.position.y = s * (length / 2 - 0.2);
        g.add(plate);
        const collar = rod(0.026, 0.08, COLORS.steel);
        collar.position.y = s * (length / 2 - 0.27);
        g.add(collar);
      }
    }
    if (ez) bar.scale.set(1.1, 1, 1.1);
    scene.add(g);
    return {
      update(j) {
        g.position.copy(point(j, at)).add(new THREE.Vector3(0, lift, 0));
        const axis = at === "hands" ? j.handL.clone().sub(j.handR).normalize() : X.clone();
        g.quaternion.setFromUnitVectors(Y, axis);
      },
    };
  },

  /** A barbell with one end in a floor pivot behind or in front of the figure, held at the other end. */
  landmine(scene, { pivot = [0, 0.05, -1.1], hand = "hands", plate = 0.17 } = {}) {
    const g = new THREE.Group();
    const bar = rod(0.016, 1, COLORS.steel);
    const p = vec(pivot);
    const base = box(0.16, 0.06, 0.16, COLORS.frame, 0.015);
    base.position.copy(p).setY(0.03);
    scene.add(base);
    const disc = outlined(new THREE.CylinderGeometry(plate, plate, 0.05, 40), toon(COLORS.iron));
    const sleeve = rod(0.025, 0.25, COLORS.steel);
    g.add(bar, disc, sleeve);
    scene.add(g);
    return {
      update(j) {
        const grip = point(j, hand);
        const dir = grip.clone().sub(p).normalize();
        const end = grip.clone().addScaledVector(dir, 0.05);
        along(bar, Y, p, end);
        bar.scale.y = end.distanceTo(p);
        along(sleeve, Y, end.clone().addScaledVector(dir, -0.28), end.clone().addScaledVector(dir, -0.03));
        disc.position.copy(end).addScaledVector(dir, -0.3);
        disc.quaternion.setFromUnitVectors(Y, dir);
      },
    };
  },

  // ---- Cables and bands ----

  /** A cable column, its pulley at a height, with a cable running to a handle in the hands. */
  cable(scene, { at = [0, 0, 1.2], height = 1.7, to = "hands", handle = "rope", tower = true } = {}) {
    const base = vec(at);
    const towerMesh = box(0.22, 2.1, 0.16, COLORS.frame, 0.02);
    towerMesh.position.copy(base).setY(1.05).add(new THREE.Vector3(0, 0, base.z > 0 ? 0.09 : -0.09));
    if (Math.abs(base.x) > Math.abs(base.z)) towerMesh.position.copy(base).setY(1.05).add(new THREE.Vector3(base.x > 0 ? 0.09 : -0.09, 0, 0));
    if (tower) scene.add(towerMesh);
    const pulley = vec([base.x, height, base.z]);
    const wheel = outlined(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 20), toon(COLORS.iron));
    wheel.position.copy(pulley);
    wheel.rotation.z = Math.PI / 2;
    scene.add(wheel);
    const wire = rod(0.006, 1, COLORS.outline);
    scene.add(wire);
    const parts = [];
    if (handle === "rope") for (let i = 0; i < 2; i++) { const r = rod(0.014, 1, COLORS.band); scene.add(r); parts.push(r); }
    if (handle === "bar") { const r = rod(0.013, 1, COLORS.steel); scene.add(r); parts.push(r); }
    if (handle === "d" && /^hand[LR]$/.test(to)) parts.push(PROPS.grip(scene, { hand: to.slice(4) }));
    if (handle === "strap") { const cuff = PROPS.pad(scene, { at: to, size: [0.1, 0.05, 0.1], color: COLORS.band }); parts.push(cuff); }
    return {
      update(j) {
        if (handle === "rope") {
          const knot = point(j, "hands").lerp(pulley, 0.12);
          along(wire, Y, pulley, knot); wire.scale.y = pulley.distanceTo(knot);
          along(parts[0], Y, knot, j.handL); parts[0].scale.y = knot.distanceTo(j.handL) + 0.05;
          along(parts[1], Y, knot, j.handR); parts[1].scale.y = knot.distanceTo(j.handR) + 0.05;
        } else if (handle === "bar") {
          const mid = point(j, "hands");
          along(wire, Y, pulley, mid); wire.scale.y = pulley.distanceTo(mid);
          const a = j.handL.clone().sub(j.handR).normalize().multiplyScalar(0.3);
          along(parts[0], Y, mid.clone().sub(a), mid.clone().add(a)); parts[0].scale.y = 0.6;
        } else {
          const end = point(j, to);
          along(wire, Y, pulley, end); wire.scale.y = pulley.distanceTo(end);
          parts.forEach((p) => p.update(j));
        }
      },
    };
  },

  /** A resistance band from an anchor (a point in the room or on the figure) to a hand, or between two points. */
  band(scene, { from, to }) {
    const tube = rod(0.012, 1, COLORS.band);
    scene.add(tube);
    return {
      update(j) {
        const a = point(j, from), b = point(j, to);
        along(tube, Y, a, b);
        tube.scale.y = Math.max(0.01, a.distanceTo(b));
      },
    };
  },

  /** A band looped around both legs, at the knees or ankles. */
  loop(scene, { at = "knee" } = {}) {
    const tube = rod(0.014, 1, COLORS.band);
    scene.add(tube);
    return {
      update(j) {
        const a = j[at + "L"].clone(), b = j[at + "R"].clone();
        along(tube, Y, a, b);
        tube.scale.y = a.distanceTo(b);
      },
    };
  },

  // ---- Things in the room ----

  /** A bench. angle 0 is flat; a positive angle raises the back rest at the head end (toward -z). */
  bench(scene, { at = [0, 0, 0], yaw = 0, length = 1.2, height = 0.44, angle = 0, seat = 0.4 } = {}) {
    const g = new THREE.Group();
    g.position.copy(vec(at));
    g.rotation.y = (yaw * Math.PI) / 180;
    const legs = box(0.08, height - 0.06, 0.08, COLORS.frame, 0.01);
    legs.position.set(0, (height - 0.06) / 2, 0);
    const legs2 = legs.clone(true);
    legs.position.z = length / 2 - 0.1; legs2.position.z = -length / 2 + 0.1;
    const foot = box(0.4, 0.04, 0.06, COLORS.frame, 0.01);
    foot.position.set(0, 0.02, length / 2 - 0.1);
    const foot2 = foot.clone(true); foot2.position.z = -length / 2 + 0.1;
    g.add(legs, legs2, foot, foot2);
    if (angle === 0) {
      const pad = box(0.28, 0.07, length, COLORS.pad, 0.025);
      pad.position.y = height - 0.035;
      g.add(pad);
    } else {
      const seatPad = box(0.28, 0.07, seat, COLORS.pad, 0.025);
      seatPad.position.set(0, height - 0.035, length / 2 - seat / 2);
      const back = box(0.28, 0.07, length - seat, COLORS.pad, 0.025);
      const hinge = new THREE.Group();
      hinge.position.set(0, height - 0.035, length / 2 - seat);
      back.position.z = -(length - seat) / 2;
      hinge.rotation.x = (angle * Math.PI) / 180;
      hinge.add(back);
      g.add(seatPad, hinge);
      // Move the back leg under the middle of the tilted back rest, so it holds it up.
      const half = (length - seat) / 2, tilt = (angle * Math.PI) / 180;
      const under = length / 2 - seat - half * Math.cos(tilt), top = height - 0.06 + half * Math.sin(tilt);
      g.remove(legs2);
      const strut = box(0.08, top, 0.08, COLORS.frame, 0.01);
      strut.position.set(0, top / 2, under);
      foot2.position.z = under;
      g.add(strut);
    }
    scene.add(g);
    return { update() {} };
  },

  /** A bar overhead to hang from. */
  pullUpBar(scene, { height = 2.25, width = 1.3, z = 0 } = {}) {
    const g = new THREE.Group();
    const bar = rod(0.018, width, COLORS.steel);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, height, z);
    g.add(bar);
    for (const s of [-1, 1]) {
      const post = box(0.07, height + 0.05, 0.07, COLORS.frame, 0.01);
      post.position.set(s * (width / 2 + 0.035), (height + 0.05) / 2, z);
      g.add(post);
    }
    scene.add(g);
    return { update() {} };
  },

  /** An upright post or a frame bar from one point to another, for machines. */
  post(scene, { from, to, width = 0.06, color = COLORS.frame }) {
    const b = box(width, 1, width, color, 0.01);
    const a = vec(from), c = vec(to);
    along(b, Y, a, c);
    b.scale.y = a.distanceTo(c);
    scene.add(b);
    return { update() {} };
  },

  /** A block or step at a point, such as a plyo box or the pads of a machine. at is the middle of its base. */
  block(scene, { at = [0, 0, 0], size = [0.5, 0.4, 0.4], color = COLORS.pad, turn = 0, yaw = 0, roll = 0 }) {
    const b = box(size[0], size[1], size[2], color, 0.025);
    b.position.copy(vec(at)).add(new THREE.Vector3(0, size[1] / 2, 0));
    b.rotation.set((turn * Math.PI) / 180, (yaw * Math.PI) / 180, (roll * Math.PI) / 180, "YXZ");
    scene.add(b);
    return { update() {} };
  },
};
