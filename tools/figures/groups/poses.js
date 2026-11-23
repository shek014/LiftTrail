// Building blocks for poses that many exercises share. Positions are in metres, with the figure
// over the origin facing +z and +x on its left. See figure.js for how a pose is described.

export const STAND = 0.985; // Pelvis height when standing with soft knees.
export const BENCH = 0.44; // The top of a bench.

/** Feet on the floor, width apart from the middle, at depth z. */
export const feet = (width = 0.11, z = 0, pole) => ({ to: [width, 0.07, z], ...(pole && { pole }) });

/** Standing. lean tips the whole body forward from the hips, moving the hips back to stay balanced. */
export function stand({ lean = 0, width = 0.11, knees = 0, ...rest } = {}) {
  const k = lean / 60;
  return {
    pelvis: { at: [0, STAND - 0.06 * k - knees, -0.13 * k - knees * 0.4], turn: [lean, 0, 0] },
    legs: feet(width, 0.02, [0.2, 0, 1]),
    head: lean > 30 ? [-lean * 0.45, 0, 0] : [0, 0, 0],
    ...rest,
  };
}

/** Lying face up on a flat bench that runs along z, head toward -z, feet on the floor. */
export function onBench({ arch = 0, ...rest } = {}) {
  return {
    pelvis: { at: [0, BENCH + 0.12, 0.25], turn: [-90 + arch, 0, 0] },
    legs: { to: [0.22, 0.07, 0.62], pole: [0.3, 1, 0.3] },
    head: [10, 0, 0],
    ...rest,
  };
}

/** Lying face up on the floor, head toward -z, knees bent and feet flat. */
export function onFloor({ knees = true, ...rest } = {}) {
  return {
    pelvis: { at: [0, 0.12, 0.3], turn: [-90, 0, 0] },
    legs: knees ? { to: [0.16, 0.07, 0.75], pole: [0.2, 1, 0.3] } : { flex: 0, flat: false },
    head: [12, 0, 0],
    ...rest,
  };
}

/** Sitting upright on a seat of the given height, feet on the floor in front. */
export function seated({ height = BENCH, lean = 0, feetZ = 0.5, width = 0.2, ...rest } = {}) {
  return {
    pelvis: { at: [0, height + 0.1, 0], turn: [lean, 0, 0] },
    legs: { to: [width, 0.07, feetZ], pole: [0.2, 0.3, 1] },
    ...rest,
  };
}

/** Kneeling upright on both knees, shins on the floor behind. */
export function kneeling({ lean = 0, ...rest } = {}) {
  return {
    pelvis: { at: [0, 0.6, 0], turn: [lean, 0, 0] },
    legs: { to: [0.12, 0.08, -0.42], pole: [0.1, -0.3, 1], flat: false, point: 70 },
    ...rest,
  };
}

/** Arms hanging straight down from the shoulders, holding something at width from the middle. */
export const hang = (width = 0.2) => ({ at: [width, -0.24, 0.08], pole: [0.3, 0, -1] });

/** A static hold animates as a small movement, like a breath, so it doesn't look frozen. */
export function hold(pose, change) {
  return [pose, { ...pose, ...change }];
}
