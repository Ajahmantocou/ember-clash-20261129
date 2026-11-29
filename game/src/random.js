// Ember Clash — random.js
// Pengacak deterministik (mulberry32): satu seed selalu menghasilkan urutan
// angka yang sama, jadi adegan screenshot dan perilaku CPU bisa direproduksi
// persis dari ?seed= yang sama.

export function makeSeededRandom(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomInRange(rng, min, max) {
  return min + rng() * (max - min);
}

export function randomPick(rng, items) {
  return items[Math.floor(rng() * items.length)];
}

export function randomInt(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}
