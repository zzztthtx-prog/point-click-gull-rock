// A small seeded random number generator (mulberry32) so a scene, its grain and
// its rain always look the same for a given seed, and the ?shot= scenes are
// reproducible frame for frame.
export function createRandom(seed) {
  let state = seed >>> 0;
  return function random() {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A random integer in [min, max). */
export function randomInt(random, min, max) {
  return min + Math.floor(random() * (max - min));
}

/** Pick one element of an array. */
export function randomPick(random, array) {
  return array[Math.floor(random() * array.length)];
}
