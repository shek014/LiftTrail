// The "ink" style: black lines on white, like a line drawing.
//
// Each part is drawn in flat colours that record which part it is, what it's made of, how far away
// it is and which way it faces. Lines then go:
//   - round the outside of everything, heaviest, like an artist's outer contour;
//   - wherever one part passes in front of another with a gap in depth between them;
//   - wherever two parts meet at an angle, such as a muscle on a limb or the arm against the
//     shoulder. These creases are drawn only on their shaded underside, and thinner the gentler the
//     angle, so they taper away where a muscle blends into the body;
//   - wherever one material meets another, such as the edge of the shorts.
// Where two parts of the body meet smoothly there is no line, as in a hand-drawn figure.

import * as THREE from "three";

const SCALE = 2; // Drawn at twice the size and shrunk, which smooths the lines.
const OUTLINE = 3.6; // Half the outer line's width, in pixels of the larger picture.
const INNER = 2.6; // Half the width of the heaviest inner line.
const THINNEST = 1.1; // Half the width of the faintest crease.
const GAP = 0.04; // Metres of depth between two parts before a full line is drawn between them.
const NEAR = 0.012; // A smaller gap than GAP but more than this is a muscle's edge, drawn like a crease.
const CREASE = 0.3; // How sharply two parts must meet (1 - cos of the angle) for a crease to start.
const SHADED = 0; // Creases are drawn where the surface faces lower than this (its normal's height on screen).

const vertexShader = `
  varying float depth;
  varying vec3 facing;
  void main() {
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    depth = -view.z;
    facing = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * view;
  }`;
const fragmentShader = `
  uniform float part;
  varying float depth;
  varying vec3 facing;
  void main() {
    vec3 n = normalize(facing);
    gl_FragColor = vec4(part, depth, n.x, n.y);
  }`;

function disc(radius) {
  const out = [];
  const r = Math.ceil(radius);
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= radius * radius) out.push([x, y]);
  return out;
}
// Line widths come in a few steps, with the outline as the last.
const WEIGHTS = 6;
const widthOf = (k) => (k === WEIGHTS ? OUTLINE : THINNEST + ((INNER - THINNEST) * k) / (WEIGHTS - 1));

// A pen's line swells and thins as it goes. This smooth pattern, fixed to the page, scales each
// line's width between about 0.7 and 1.25 times, so long lines vary like hand-drawn ones.
const wobble = (x, y) => 1 + 0.28 * Math.sin(x * 0.029 + y * 0.013) * Math.sin(y * 0.023 - x * 0.009 + 1.3);

// Brushes for widths in quarter-pixel steps, each worked out once.
const brushes = new Map();
function brush(radius) {
  const key = Math.max(1, Math.round(radius * 4));
  if (!brushes.has(key)) brushes.set(key, disc(key / 4));
  return brushes.get(key);
}

export class Ink {
  constructor(width, height) {
    this.w = width * SCALE;
    this.h = height * SCALE;
    this.target = new THREE.WebGLRenderTarget(this.w, this.h, { type: THREE.FloatType });
    this.pixels = new Float32Array(this.w * this.h * 4);
    this.weight = new Int8Array(this.w * this.h); // -1 for no line, else which brush; WEIGHTS for the outline.
    this.big = Object.assign(document.createElement("canvas"), { width: this.w, height: this.h });
    this.out = Object.assign(document.createElement("canvas"), { width, height });
    this.materials = new Map();
    this.stuffs = new Map();
  }

  material(mesh) {
    if (!this.materials.has(mesh.uuid)) {
      // What the part is made of, told apart by its colour, numbered from 1.
      const colour = mesh.material.color?.getHex() ?? 0;
      if (!this.stuffs.has(colour)) this.stuffs.set(colour, this.stuffs.size + 1);
      const part = (this.materials.size + 1) * 64 + this.stuffs.get(colour);
      this.materials.set(mesh.uuid, new THREE.ShaderMaterial({ uniforms: { part: { value: part } }, vertexShader, fragmentShader }));
    }
    return this.materials.get(mesh.uuid);
  }

  /** Draws the scene as lines and returns a canvas of the picture's normal size. */
  render(renderer, scene, camera) {
    // Swap every part's material for one that records the part, and hide the grey style's outlines.
    const saved = [];
    scene.traverse((o) => {
      if (!o.isMesh) return;
      saved.push([o, o.material, o.visible]);
      if (o.material.isShaderMaterial && o.material.side === THREE.BackSide) o.visible = false;
      else o.material = this.material(o);
    });
    renderer.setRenderTarget(this.target);
    renderer.setClearColor(0x000000, 0);
    renderer.clear();
    renderer.render(scene, camera);
    renderer.readRenderTargetPixels(this.target, 0, 0, this.w, this.h, this.pixels);
    renderer.setRenderTarget(null);
    for (const [o, material, visible] of saved) Object.assign(o, { material, visible });

    // How heavy a line goes between two neighbouring pixels: -1 for none.
    const { w, h, pixels: p, weight } = this;
    const between = (a, b) => {
      const inA = p[a * 4 + 1] > 0, inB = p[b * 4 + 1] > 0;
      if (inA !== inB) return WEIGHTS;
      if (!inA || p[a * 4] === p[b * 4]) return -1;
      if (p[a * 4] % 64 !== p[b * 4] % 64) return WEIGHTS - 1; // A change of material.
      const gap = Math.abs(p[a * 4 + 1] - p[b * 4 + 1]);
      if (gap > GAP) return WEIGHTS - 1; // One part well in front of another, such as an arm across the body.
      const ax = p[a * 4 + 2], ay = p[a * 4 + 3], bx = p[b * 4 + 2], by = p[b * 4 + 3];
      const az = Math.sqrt(Math.max(0, 1 - ax * ax - ay * ay)), bz = Math.sqrt(Math.max(0, 1 - bx * bx - by * by));
      // A muscle standing a little proud of the body counts as a sharp crease.
      const bend = gap > NEAR ? 1 : 1 - (ax * bx + ay * by + az * bz);
      if (bend < CREASE) return -1;
      // Like an artist's stroke, a crease is drawn only along its shaded underside, and thins out as
      // it curves up toward the light, so a muscle gets a curved stroke rather than a closed loop.
      const shade = Math.min(1, (SHADED - (ay + by) / 2) / 0.3);
      if (shade <= 0) return -1;
      // Seen side on, the muscles are already shown by the outline, so creases there fade out.
      const facing = Math.min(1, ((az + bz) / 2 - 0.35) / 0.35);
      if (facing <= 0) return -1;
      return Math.min(WEIGHTS - 1, Math.floor(((bend - CREASE) / 0.5) * WEIGHTS * shade * facing));
    };
    weight.fill(-1);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        let k = -1;
        if (x + 1 < w) k = Math.max(k, between(i, i + 1));
        if (y + 1 < h) k = Math.max(k, between(i, i + w));
        weight[i] = k;
      }
    }

    // Paint: lines in black, the figure in white and the rest left clear. The render target is
    // upside down compared with a canvas, so rows are flipped.
    const ctx = this.big.getContext("2d");
    const image = ctx.createImageData(w, h);
    const d = image.data;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const k = weight[y * w + x];
        if (k < 0) continue;
        for (const [dx, dy] of brush(widthOf(k) * wobble(x, y))) {
          const px = x + dx, py = y + dy;
          if (px < 0 || py < 0 || px >= w || py >= h) continue;
          const o = ((h - 1 - py) * w + px) * 4;
          d[o] = d[o + 1] = d[o + 2] = 20;
          d[o + 3] = 255;
        }
      }
    }
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x, o = ((h - 1 - y) * w + x) * 4;
        if (p[i * 4 + 1] > 0 && d[o + 3] === 0) d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 255;
      }
    }
    ctx.putImageData(image, 0, 0);
    const out = this.out.getContext("2d");
    out.clearRect(0, 0, this.out.width, this.out.height);
    out.imageSmoothingQuality = "high";
    out.drawImage(this.big, 0, 0, this.out.width, this.out.height);
    return this.out;
  }
}
