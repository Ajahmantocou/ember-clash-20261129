// Ember Clash — combat.js
// Penyelesaian tempur: kotak serang vs kotak badan, block, chip damage,
// hitstop, knockback, meter, proyektil, dan jalannya ronde.
// Semua angka damage/startup/recovery dibaca dari config.js.

import { MAX_HP, MOVES, PROJECTILE, STAGE_LEFT, STAGE_RIGHT } from './config.js';
import {
  applyHitToFighter,
  fighterAttackBox,
  fighterHurtbox,
  fighterIsBlocking,
} from './fighters.js';

export function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function createWorld(rng) {
  return {
    rng,
    frame: 0,
    round: 1,
    phase: 'intro', // intro | fight | roundEnd | matchEnd
    phaseFrame: 0,
    timer: 60,
    timerFrames: 0,
    fighters: [],
    projectiles: [],
    particles: [],
    popups: [],
    hitstop: 0,
    shake: 0,
    winner: null,
    roundWinner: null,
    lastHitWasBlock: false,
    spawnProjectile() {},
    onJump() {},
    onLand() {},
    onHitSound() {},
    onBlockSound() {},
    onRoundEndSound() {},
  };
}

export function spawnHitSparks(world, x, y, color, count, big) {
  for (let i = 0; i < count; i++) {
    const angle = world.rng() * Math.PI * 2;
    const speed = 2 + world.rng() * (big ? 7 : 4.5);
    world.particles.push({
      kind: 'spark',
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.5,
      life: 10 + Math.floor(world.rng() * 10),
      maxLife: 20,
      color,
      size: big ? 7 + world.rng() * 5 : 4 + world.rng() * 3,
    });
  }
}

export function spawnBlockSpark(world, x, y) {
  for (let i = 0; i < 10; i++) {
    const angle = -Math.PI / 2 + (world.rng() - 0.5) * 1.8;
    const speed = 2 + world.rng() * 4;
    world.particles.push({
      kind: 'spark',
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 8 + Math.floor(world.rng() * 8),
      maxLife: 16,
      color: '#9be8ff',
      size: 3 + world.rng() * 2,
    });
  }
  world.popups.push({ text: 'BLOCK', x, y: y - 46, life: 34, maxLife: 34, color: '#9be8ff' });
}

export function spawnDust(world, x, y, count) {
  for (let i = 0; i < count; i++) {
    world.particles.push({
      kind: 'dust',
      x: x + (world.rng() - 0.5) * 30,
      y: y - world.rng() * 6,
      vx: (world.rng() - 0.5) * 2,
      vy: -0.4 - world.rng() * 0.8,
      life: 14 + Math.floor(world.rng() * 10),
      maxLife: 24,
      color: '#c9b8a3',
      size: 4 + world.rng() * 5,
    });
  }
}

export function spawnEmberDrift(world, x, y, color) {
  world.particles.push({
    kind: 'ember',
    x,
    y,
    vx: (world.rng() - 0.5) * 0.6,
    vy: -0.8 - world.rng() * 1.2,
    life: 40 + Math.floor(world.rng() * 40),
    maxLife: 80,
    color,
    size: 2 + world.rng() * 2.5,
  });
}

function resolveMeleeHit(world, attacker, defender, move, attackBox) {
  const hurt = fighterHurtbox(defender);
  if (!boxesOverlap(attackBox, hurt)) return false;
  if (attacker.hasHit) return false;
  attacker.hasHit = true;

  const blocked = fighterIsBlocking(defender, attacker);
  const hitX = attacker.facing === 1 ? attackBox.x + attackBox.w : attackBox.x;
  const hitY = attackBox.y + attackBox.h * 0.45;

  applyHitToFighter(defender, move, attacker.x, blocked);
  attacker.meter = Math.min(100, attacker.meter + move.meterGain);

  if (blocked) {
    spawnBlockSpark(world, hitX, hitY);
    world.hitstop = 3;
    world.shake = 2;
    world.lastHitWasBlock = true;
    world.onBlockSound();
  } else {
    spawnHitSparks(world, hitX, hitY, attacker.def.colors.glow, 16, move.damage >= 12);
    world.hitstop = move.damage >= 12 ? 7 : move.damage >= 7 ? 5 : 3;
    world.shake = move.damage >= 12 ? 7 : move.damage >= 7 ? 4 : 2;
    world.lastHitWasBlock = false;
    world.popups.push({
      text: String(move.damage),
      x: hitX,
      y: hitY - 30,
      life: 30,
      maxLife: 30,
      color: '#ffffff',
    });
    world.onHitSound(move.damage);
  }
  return true;
}

export function updateProjectiles(world) {
  const [a, b] = world.fighters;
  for (const p of world.projectiles) {
    p.x += p.vx;
    p.life--;
    p.trail.push({ x: p.x, y: p.y });
    if (p.trail.length > 8) p.trail.shift();
    const target = p.owner === a ? b : a;
    const hurt = fighterHurtbox(target);
    const box = { x: p.x - PROJECTILE.radius, y: p.y - PROJECTILE.radius, w: PROJECTILE.radius * 2, h: PROJECTILE.radius * 2 };
    if (target.state !== 'ko' && boxesOverlap(box, hurt)) {
      const move = MOVES.special;
      const blocked = fighterIsBlocking(target, p.owner);
      applyHitToFighter(target, move, p.x, blocked);
      spawnHitSparks(world, p.x, p.y, p.color, blocked ? 8 : 18, !blocked);
      if (blocked) spawnBlockSpark(world, p.x, p.y);
      world.hitstop = blocked ? 3 : 5;
      world.shake = blocked ? 2 : 5;
      p.dead = true;
      world.onHitSound(blocked ? 1 : move.damage);
    }
    if (p.x < STAGE_LEFT - 40 || p.x > STAGE_RIGHT + 40 || p.life <= 0) p.dead = true;
  }
  world.projectiles = world.projectiles.filter((p) => !p.dead);
}

export function updateParticles(world) {
  for (const p of world.particles) {
    p.x += p.vx;
    p.y += p.vy;
    if (p.kind === 'spark') p.vy += 0.25;
    if (p.kind === 'dust') {
      p.vx *= 0.96;
      p.vy *= 0.96;
    }
    p.life--;
  }
  world.particles = world.particles.filter((p) => p.life > 0);
  for (const pop of world.popups) {
    pop.y -= 0.9;
    pop.life--;
  }
  world.popups = world.popups.filter((p) => p.life > 0);
}

export function resolveCombat(world) {
  const [a, b] = world.fighters;
  if (world.phase !== 'fight') return;
  for (const [attacker, defender] of [[a, b], [b, a]]) {
    const box = fighterAttackBox(attacker);
    if (!box || defender.state === 'ko') continue;
    const move = MOVES[attacker.attackId];
    resolveMeleeHit(world, attacker, defender, move, box);
  }
}

export function updateRoundTimer(world) {
  if (world.phase !== 'fight') return;
  world.timerFrames++;
  if (world.timerFrames >= 60) {
    world.timerFrames = 0;
    world.timer--;
    if (world.timer <= 0) {
      world.timer = 0;
      endRound(world, null); // Waktu habis: yang HP-nya lebih banyak menang.
    }
  }
}

export function checkKnockout(world) {
  const [a, b] = world.fighters;
  if (world.phase !== 'fight') return;
  if (a.hp <= 0 || b.hp <= 0) {
    const winner = a.hp <= 0 ? b : a;
    const loser = a.hp <= 0 ? a : b;
    loser.state = 'ko';
    loser.stateFrame = 0;
    endRound(world, winner);
  }
}

export function endRound(world, winner) {
  const [a, b] = world.fighters;
  if (!winner) {
    if (a.hp === b.hp) {
      world.roundWinner = null; // Seri: ronde diulang tanpa poin.
    } else {
      winner = a.hp > b.hp ? a : b;
    }
  }
  world.roundWinner = winner || null;
  world.phase = 'roundEnd';
  world.phaseFrame = 0;
  if (winner) {
    winner.wins++;
    winner.state = 'win';
    winner.stateFrame = 0;
    world.winner = winner.wins >= 2 ? winner : null;
    world.onRoundEndSound(winner.wins >= 2);
  }
}

export function startNextRound(world, resetFighters) {
  const [a, b] = world.fighters;
  world.round++;
  world.timer = 60;
  world.timerFrames = 0;
  world.projectiles = [];
  world.popups = [];
  world.hitstop = 0;
  world.shake = 0;
  world.roundWinner = null;
  world.winner = null;
  resetFighters(a, b);
  world.phase = 'intro';
  world.phaseFrame = 0;
}

export function hpRatio(f) {
  return Math.max(0, f.hp) / MAX_HP;
}
