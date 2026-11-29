// Ember Clash — fighters.js
// Mesin keadaan petarung: berdiri, jalan, lompat, jongkok, block, menyerang,
// terkena, dan KO. Satu petarung = satu objek keadaan; semua transisi
// (startup -> aktif -> recovery, hitstun, blockstun) hidup di sini.

import {
  GRAVITY,
  GROUND_Y,
  MOVES,
  STAGE_LEFT,
  STAGE_RIGHT,
} from './config.js';

export function makeFighter(def, side, startX) {
  return {
    def,
    side, // 1 = kiri, 2 = kanan
    x: startX,
    y: GROUND_Y,
    vx: 0,
    vy: 0,
    facing: side === 1 ? 1 : -1,
    hp: 100,
    meter: 0,
    state: 'idle', // idle | walk | jump | crouch | block | attack | hitstun | blockstun | ko | win | intro
    stateFrame: 0,
    attackId: null,
    hasHit: false,
    firedSpecial: false,
    wins: 0,
    walkPhase: 0,
    flash: 0,
  };
}

export function fighterHurtbox(f) {
  const crouching = f.state === 'crouch' || f.state === 'block';
  const h = crouching ? f.def.bodyH * 0.66 : f.def.bodyH;
  return {
    x: f.x - f.def.bodyW / 2,
    y: f.y - h,
    w: f.def.bodyW,
    h,
  };
}

export function fighterAttackBox(f) {
  if (f.state !== 'attack' || !f.attackId) return null;
  const move = MOVES[f.attackId];
  const frame = f.stateFrame;
  if (frame < move.startup || frame >= move.startup + move.active) return null;
  const reach = move.range;
  const top = f.y - move.height;
  return {
    x: f.facing === 1 ? f.x : f.x - reach,
    y: top,
    w: reach,
    h: move.height,
  };
}

function startAttack(f, attackId) {
  f.state = 'attack';
  f.stateFrame = 0;
  f.attackId = attackId;
  f.hasHit = false;
  f.firedSpecial = false;
  f.vx = 0;
}

function startHitstun(f, frames) {
  f.state = 'hitstun';
  f.stateFrame = 0;
  f.attackId = null;
  f.hitstunFrames = frames;
}

function startBlockstun(f, frames) {
  f.state = 'blockstun';
  f.stateFrame = 0;
  f.attackId = null;
  f.blockstunFrames = frames;
}

export function fighterIsBlocking(f, opponent) {
  // Block hanya saat berdiri menahan arah menjauh dari lawan.
  // Jongkok (crouch) merendahkan badan tapi tidak mem-block.
  if (f.state !== 'block') return false;
  if (f.y < GROUND_Y) return false;
  return true;
}

// Apakah petarung sedang menahan tombol menjauh dari lawan.
export function fighterHoldingBlock(f, pad, opponent) {
  if (f.y < GROUND_Y) return false;
  const away = opponent.x > f.x ? pad.left : pad.right;
  return away;
}

export function fighterCanAct(f) {
  return (
    f.state === 'idle' ||
    f.state === 'walk' ||
    f.state === 'crouch' ||
    f.state === 'block'
  );
}

export function updateFighter(f, pad, opponent, world) {
  if (f.state === 'ko' || f.state === 'win' || f.state === 'intro') {
    f.stateFrame++;
    return;
  }

  // Selalu menghadap lawan saat di tanah dan tidak sedang menyerang.
  if (f.y >= GROUND_Y && f.state !== 'attack' && f.state !== 'hitstun' && f.state !== 'blockstun') {
    f.facing = opponent.x >= f.x ? 1 : -1;
  }

  switch (f.state) {
    case 'hitstun': {
      f.stateFrame++;
      f.x += f.vx;
      f.vx *= 0.86;
      if (f.stateFrame >= (f.hitstunFrames || 12)) {
        f.state = 'idle';
        f.stateFrame = 0;
        f.vx = 0;
      }
      break;
    }
    case 'blockstun': {
      f.stateFrame++;
      f.x += f.vx;
      f.vx *= 0.8;
      if (f.stateFrame >= (f.blockstunFrames || 8)) {
        f.state = 'idle';
        f.stateFrame = 0;
        f.vx = 0;
      }
      break;
    }
    case 'attack': {
      f.stateFrame++;
      const move = MOVES[f.attackId];
      const total = move.startup + move.active + move.recovery;
      // Jurus spesial: proyektil dilepas tepat di akhir startup.
      if (
        f.attackId === 'special' &&
        !f.firedSpecial &&
        f.stateFrame >= move.startup
      ) {
        f.firedSpecial = true;
        world.spawnProjectile(f);
      }
      if (f.stateFrame >= total) {
        f.state = 'idle';
        f.stateFrame = 0;
        f.attackId = null;
      }
      break;
    }
    case 'jump': {
      // Di udara: kendali udara + gravitasi ditangani setelah switch.
      f.stateFrame++;
      break;
    }
    default: {
      // Keadaan bebas: jalan, lompat, jongkok, block, atau mulai jurus.
      if (pad.up && f.y >= GROUND_Y) {
        f.vy = f.def.jumpVel;
        f.y += f.vy;
        f.state = 'jump';
        f.stateFrame = 0;
        world.onJump(f);
      } else if (fighterHoldingBlock(f, pad, opponent)) {
        f.state = 'block';
        f.stateFrame++;
        f.vx = 0;
      } else if (pad.down) {
        f.state = 'crouch';
        f.stateFrame++;
        f.vx = 0;
      } else if (pad.left || pad.right) {
        const dir = pad.left ? -1 : 1;
        // Tidak bisa jalan menembus lawan: dorong pelan bila berhimpitan.
        const gap = Math.abs(opponent.x - f.x);
        const pushing = gap < 78 && Math.sign(opponent.x - f.x) === dir;
        f.vx = pushing ? dir * 0.8 : dir * f.def.walkSpeed;
        f.x += f.vx;
        f.state = 'walk';
        f.stateFrame++;
        f.walkPhase += 0.22;
      } else {
        f.state = 'idle';
        f.stateFrame++;
        f.vx = 0;
      }

      if (f.state === 'block' || f.state === 'crouch' || f.state === 'idle' || f.state === 'walk') {
        if (pad.jab) startAttack(f, 'jab');
        else if (pad.kick) startAttack(f, 'kick');
        else if (pad.heavy) startAttack(f, 'heavy');
        else if (pad.special && f.meter >= 50) {
          f.meter -= 50;
          startAttack(f, 'special');
        }
      }
      break;
    }
  }

  // Fisika lompat.
  if (f.state === 'jump' || f.y < GROUND_Y) {
    f.vy += GRAVITY;
    f.y += f.vy;
    const dir = (pad.left ? -1 : 0) + (pad.right ? 1 : 0);
    f.x += dir * f.def.walkSpeed * 0.85;
    if (f.y >= GROUND_Y) {
      f.y = GROUND_Y;
      f.vy = 0;
      if (f.state === 'jump') {
        f.state = 'idle';
        f.stateFrame = 0;
        world.onLand(f);
      }
    }
  }

  // Jaga tetap di dalam arena.
  f.x = Math.max(STAGE_LEFT + 30, Math.min(STAGE_RIGHT - 30, f.x));

  // Dua badan tidak boleh saling tembus.
  const gap = Math.abs(opponent.x - f.x);
  if (gap < 62 && f.y >= GROUND_Y && opponent.y >= GROUND_Y) {
    const push = (62 - gap) / 2;
    f.x += f.x < opponent.x ? -push : push;
    f.x = Math.max(STAGE_LEFT + 30, Math.min(STAGE_RIGHT - 30, f.x));
  }

  if (f.flash > 0) f.flash--;
}

export function applyHitToFighter(f, move, fromX, blocked) {
  if (blocked) {
    f.hp = Math.max(1, f.hp - 1); // Chip damage: block mengurangi, bukan meniadakan.
    f.meter = Math.min(100, f.meter + 4);
    startBlockstun(f, move.blockstun);
    f.vx = (f.x < fromX ? -1 : 1) * 2.2;
  } else {
    f.hp = Math.max(0, f.hp - move.damage);
    f.meter = Math.min(100, f.meter + 7);
    startHitstun(f, move.hitstun);
    f.vx = (f.x < fromX ? -1 : 1) * move.knockback;
    f.flash = 6;
  }
}

export function resetFighterForRound(f, startX) {
  f.x = startX;
  f.y = GROUND_Y;
  f.vx = 0;
  f.vy = 0;
  f.hp = 100;
  f.meter = Math.min(f.meter, 50);
  f.state = 'intro';
  f.stateFrame = 0;
  f.attackId = null;
  f.hasHit = false;
  f.firedSpecial = false;
  f.flash = 0;
}
