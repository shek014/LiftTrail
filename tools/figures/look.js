// How everything is drawn: flat bands of shading with a dark outline, in shades of grey.
//
// Everything stays grey so it sits well on the app's light and dark themes alike. The background
// is left transparent.

import * as THREE from "three";

// Everything is drawn as black lines on white, like a line drawing (see ink.js). ?style=grey on the
// page draws the older shaded grey look instead.
export const INK = new URLSearchParams(globalThis.location?.search ?? "").get("style") !== "grey";

export const COLORS = {
  skin: 0xffffff,
  shorts: 0x9c9c9c,
  shoe: 0x5a5a5a,
  iron: 0x4a4a4a,
  steel: 0xb4b4b4,
  pad: 0x7c7c7c,
  frame: 0xc8c8c8,
  band: 0x8a8a8a,
  outline: 0x141414,
};

// Three tones: shadow, mid and lit.
const ramp = new THREE.DataTexture(new Uint8Array([120, 120, 120, 255, 190, 190, 190, 255, 255, 255, 255, 255]), 3, 1);
ramp.minFilter = ramp.magFilter = THREE.NearestFilter;
ramp.needsUpdate = true;

const cache = new Map();
export function toon(color) {
  if (!cache.has(color)) cache.set(color, new THREE.MeshToonMaterial({ color, gradientMap: ramp }));
  return cache.get(color);
}

/** The outline's width in pixels. Set by the renderer, since it depends on the picture's size. */
export const outlineUniforms = { width: { value: 3 }, viewport: { value: new THREE.Vector2(480, 480) } };

// Draws the back faces pushed outward on screen by a fixed number of pixels, so every part gets an
// outline of the same width however near or far it is.
const outlineMaterial = new THREE.ShaderMaterial({
  uniforms: outlineUniforms,
  side: THREE.BackSide,
  vertexShader: `
    uniform float width;
    uniform vec2 viewport;
    void main() {
      vec4 clip = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      vec2 n = normalize((projectionMatrix * vec4(normalMatrix * normal, 0.0)).xy + 1e-6);
      clip.xy += n * width * 2.0 / viewport * clip.w;
      gl_Position = clip;
    }`,
  fragmentShader: `void main() { gl_FragColor = vec4(${(COLORS.outline >> 16) / 255}, ${(COLORS.outline >> 16) / 255}, ${(COLORS.outline >> 16) / 255}, 1.0); }`,
});

/** A mesh with an outline. */
export function outlined(geometry, material) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.add(new THREE.Mesh(geometry, outlineMaterial));
  return mesh;
}

export function lights(scene) {
  scene.add(new THREE.AmbientLight(0xffffff, 0.55));
  const key = new THREE.DirectionalLight(0xffffff, 2.0);
  key.position.set(1.5, 3, 2.5);
  scene.add(key);
  return key;
}
