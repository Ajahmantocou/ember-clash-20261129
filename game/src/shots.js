// Ember Clash — shots.js
// Adegan deterministik untuk screenshot: tiap mode ?shot= membangun keadaan
// dunia yang persis sama dari seed yang sama — tanpa memainkan game.
// Screenshot yang diambil adalah render asli kode game, bukan gambar palsu.

import { GROUND_Y } from './config.js';
import { makeFighter } from './fighters.js';
import {
  createWorld,
  spawnBlockSpark,
  spawnHitSparks,
} from './combat.js';

export const SHOT_NAMES = ['cover', 'range', 'block', 'ko'];

function baseWorld(rng, defA, defB) {
  const world = createWorld(rng);
  const a = makeFighter(defA, 1, 440);
  const b = makeFighter(defB, 2, 840);
  world.fighters = [a, b];
  world.ghostHp = [a.hp, b.hp];
  world.clouds = [
    { x: 120, y: 120, w: 90, speed: 0.12 },
    { x: 560, y: 90, w: 120, speed: 0.08 },
    { x: 980, y: 150, w: 80, speed: 0.15 },
  ];
  world.phase = 'fight';
  world.phaseFrame = 0;
  return world;
}

// 1-cover: Raka menendang, Lira terkena — health bar, timer, ronde terlihat.
export function buildCoverShot(rng, defA, defB) {
  const world = baseWorld(rng, defA, defB);
  const [a, b] = world.fighters;
  a.x = 520;
  b.x = 640;
  a.hp = 78;
  b.hp = 92;
  a.meter = 40;
  b.meter = 25;
  world.ghostHp = [82, 95];
  world.timer = 47;
  world.round = 1;
  a.state = 'attack';
  a.attackId = 'kick';
  a.stateFrame = 9; // frame aktif tendangan
  b.state = 'hitstun';
  b.stateFrame = 4;
  b.hitstunFrames = 15;
  b.flash = 4;
  spawnHitSparks(world, 636, GROUND_Y - 96, a.def.colors.glow, 24, true);
  world.popups.push({ text: '7', x: 636, y: GROUND_Y - 150, life: 30, maxLife: 30, color: '#ffffff' });
  return world;
}

// 2-range: Bola Bara Raka meluncur jauh ke arah Lira — jurus ber-range.
export function buildRangeShot(rng, defA, defB) {
  const world = baseWorld(rng, defA, defB);
  const [a, b] = world.fighters;
  a.x = 330;
  b.x = 920;
  a.hp = 96;
  b.hp = 100;
  a.meter = 10;
  b.meter = 60;
  world.ghostHp = [96, 100];
  world.timer = 52;
  world.round = 1;
  a.state = 'attack';
  a.attackId = 'special';
  a.stateFrame = 32; // recovery setelah melepas proyektil
  b.state = 'walk';
  b.stateFrame = 12;
  b.walkPhase = 1.2;
  world.projectiles.push({
    kind: 'fireball',
    color: '#ff7a1a',
    core: '#ffd166',
    x: 660,
    y: GROUND_Y - 104,
    vx: 9,
    owner: a,
    life: 110,
    trail: [
      { x: 580, y: GROUND_Y - 104 },
      { x: 600, y: GROUND_Y - 104 },
      { x: 620, y: GROUND_Y - 104 },
      { x: 640, y: GROUND_Y - 104 },
    ],
    spin: 0,
  });
  return world;
}

// 3-block: Lira mem-block Palu Tempa Raka — percikan block biru + teks BLOCK.
export function buildBlockShot(rng, defA, defB) {
  const world = baseWorld(rng, defA, defB);
  const [a, b] = world.fighters;
  a.x = 560;
  b.x = 700;
  a.hp = 88;
  b.hp = 95;
  a.meter = 55;
  b.meter = 45;
  world.ghostHp = [88, 96];
  world.timer = 38;
  world.round = 2;
  a.wins = 1;
  a.state = 'attack';
  a.attackId = 'heavy';
  a.stateFrame = 15; // frame aktif pukulan berat
  b.state = 'blockstun';
  b.stateFrame = 3;
  b.blockstunFrames = 14;
  spawnBlockSpark(world, 668, GROUND_Y - 100);
  return world;
}

// 4-ko: Lira KO terbaring, Raka menang — banner K.O. + RAKA WINS.
export function buildKoShot(rng, defA, defB) {
  const world = baseWorld(rng, defA, defB);
  const [a, b] = world.fighters;
  a.x = 470;
  b.x = 780;
  a.hp = 64;
  b.hp = 0;
  a.meter = 80;
  b.meter = 30;
  world.ghostHp = [64, 4];
  world.timer = 12;
  world.round = 2;
  a.wins = 2;
  a.state = 'win';
  a.stateFrame = 20;
  b.state = 'ko';
  b.stateFrame = 40;
  world.phase = 'roundEnd';
  world.phaseFrame = 80; // banner "RAKA WINS!" sudah tampil
  world.roundWinner = a;
  world.winner = a;
  spawnHitSparks(world, 760, GROUND_Y - 60, a.def.colors.glow, 10, false);
  return world;
}

export function buildShotWorld(shot, rng, defA, defB) {
  switch (shot) {
    case 'cover':
      return buildCoverShot(rng, defA, defB);
    case 'range':
      return buildRangeShot(rng, defA, defB);
    case 'block':
      return buildBlockShot(rng, defA, defB);
    case 'ko':
      return buildKoShot(rng, defA, defB);
    default:
      return null;
  }
}
