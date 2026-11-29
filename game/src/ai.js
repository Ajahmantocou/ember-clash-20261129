// Ember Clash — ai.js
// Lawan CPU sederhana untuk mode 1 pemain (dan untuk demo di layar judul).
// Bukan mesin pencari sempurna: ia membaca jarak, memilih jurus sesuai
// jangkauan, kadang mem-block saat lawan menyerang, dan kadang melompat.
// Semua keputusannya memakai RNG seeded dunia, jadi bisa direproduksi.

import { MOVES } from './config.js';
import { fighterCanAct } from './fighters.js';

export function createCpuBrain(rng, difficulty = 1) {
  let thinkCooldown = 0;
  let plan = { kind: 'idle', frames: 0 };
  return {
    decide(f, opponent, world) {
      const pad = {
        left: false,
        right: false,
        up: false,
        down: false,
        jab: false,
        kick: false,
        heavy: false,
        special: false,
        blockHeld: false,
      };
      if (world.phase !== 'fight') return pad;
      if (!fighterCanAct(f)) return pad;

      const dist = Math.abs(opponent.x - f.x);
      const toward = opponent.x > f.x ? 'right' : 'left';
      const away = toward === 'right' ? 'left' : 'right';
      const oppAttacking = opponent.state === 'attack';

      if (thinkCooldown > 0) thinkCooldown--;
      if (plan.frames > 0) {
        plan.frames--;
        if (plan.kind === 'approach') pad[toward] = true;
        if (plan.kind === 'retreat') pad[away] = true;
        if (plan.kind === 'block') pad[away] = true;
        if (plan.kind === 'crouch') pad.down = true;
        if (plan.kind === 'jump-in') {
          pad[toward] = true;
          if (plan.frames === 14) pad.up = true;
        }
        if (plan.kind === 'attack' && plan.frames === plan.total - 1) {
          pad[plan.move] = true;
        }
        return pad;
      }

      const roll = rng();
      // Lawan sedang menyerang dan dekat: kadang block, kadang balas.
      if (oppAttacking && dist < 190 && roll < 0.42 * difficulty) {
        plan = { kind: 'block', frames: 12 + Math.floor(rng() * 14) };
        return pad;
      }
      // Meter penuh dan lawan jauh: lempar proyektil.
      if (f.meter >= 50 && dist > 320 && roll < 0.6) {
        plan = { kind: 'attack', move: 'special', frames: 1, total: 1 };
        return pad;
      }
      // Dalam jangkauan: pilih jurus sesuai jarak.
      if (dist <= MOVES.jab.range + 6) {
        const pick = rng();
        const move = pick < 0.45 ? 'jab' : pick < 0.8 ? 'kick' : 'heavy';
        plan = { kind: 'attack', move, frames: 1, total: 1 };
        thinkCooldown = 14 + Math.floor(rng() * 18);
        return pad;
      }
      if (dist <= MOVES.kick.range + 10) {
        if (roll < 0.55) {
          plan = { kind: 'attack', move: rng() < 0.6 ? 'kick' : 'heavy', frames: 1, total: 1 };
          thinkCooldown = 16 + Math.floor(rng() * 16);
          return pad;
        }
        plan = { kind: 'approach', frames: 10 + Math.floor(rng() * 14) };
        return pad;
      }
      // Jauh: dekati, kadang lompat menyerang, kadang mundur sejenak.
      if (roll < 0.14) {
        plan = { kind: 'jump-in', frames: 26 };
      } else if (roll < 0.24) {
        plan = { kind: 'retreat', frames: 12 + Math.floor(rng() * 10) };
      } else if (roll < 0.3) {
        plan = { kind: 'crouch', frames: 10 + Math.floor(rng() * 8) };
      } else {
        plan = { kind: 'approach', frames: 16 + Math.floor(rng() * 20) };
      }
      thinkCooldown = 6 + Math.floor(rng() * 10);
      return pad;
    },
  };
}
