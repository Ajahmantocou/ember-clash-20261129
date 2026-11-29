// Ember Clash — main.js
// Loop utama + wiring: layar (judul / pilih / cara main / bertarung / jeda),
// langkah waktu tetap 60 Hz, hitstop, shake, ronde, dan mode ?shot=
// deterministik untuk screenshot.

import {
  FIGHTER_DEFS,
  GROUND_Y,
  MAX_METER,
  PROJECTILE,
  ROUND_TIME,
  STAGE,
  VIEW_H,
  VIEW_W,
} from './config.js';
import { makeSeededRandom } from './random.js';
import { createInput } from './input.js';
import { makeFighter, resetFighterForRound, updateFighter } from './fighters.js';
import {
  checkKnockout,
  createWorld,
  resolveCombat,
  startNextRound,
  updateParticles,
  updateProjectiles,
  updateRoundTimer,
} from './combat.js';
import { createCpuBrain } from './ai.js';
import { createAudio } from './audio.js';
import { drawFighter, drawParticles, drawPopups, drawProjectile, drawStage } from './render.js';
import { drawBanner, drawFightHints, drawHud } from './hud.js';
import { drawHelpScreen, drawPauseScreen, drawSelectScreen, drawTitleScreen, pointInRect } from './screens.js';
import { buildShotWorld } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seed = Number.parseInt(params.get('seed') || '1', 10) || 1;
const shotName = params.get('shot');
const rng = makeSeededRandom(seed);

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const audio = createAudio();
const input = createInput(canvas);

const game = {
  screen: 'title', // title | select | help | fight | paused
  mode: '1p',
  selectedP1: 'raka',
  p1Def: FIGHTER_DEFS.raka,
  p2Def: FIGHTER_DEFS.lira,
  cpu: null,
  world: null,
  frame: 0,
  paused: false,
};

function makeClouds() {
  return [
    { x: 120, y: 120, w: 90, speed: 0.12 },
    { x: 560, y: 90, w: 120, speed: 0.08 },
    { x: 980, y: 150, w: 80, speed: 0.15 },
    { x: 300, y: 200, w: 70, speed: 0.1 },
    { x: 820, y: 70, w: 100, speed: 0.06 },
  ];
}

function wireWorld(world) {
  world.clouds = makeClouds();
  world.spawnProjectile = (f) => {
    const spec = f.def.special;
    world.projectiles.push({
      kind: spec.kind,
      color: spec.color,
      core: spec.core,
      x: f.x + f.facing * 72,
      y: f.y - 100,
      vx: f.facing * PROJECTILE.speed,
      owner: f,
      life: PROJECTILE.life,
      trail: [],
      spin: 0,
    });
    audio.playSpecial();
  };
  world.onJump = () => audio.playJump();
  world.onLand = () => audio.playLand();
  world.onHitSound = (damage) => audio.playHit(damage);
  world.onBlockSound = () => audio.playBlock();
  world.onRoundEndSound = (matchOver) => {
    audio.playKO();
    if (matchOver) audio.playRound();
  };
}

function newMatch() {
  const world = createWorld(rng);
  wireWorld(world);
  const a = makeFighter(game.p1Def, 1, 440);
  const b = makeFighter(game.p2Def, 2, 840);
  world.fighters = [a, b];
  world.ghostHp = [a.hp, b.hp];
  world.timer = ROUND_TIME;
  game.world = world;
  game.cpu = game.mode === '1p' ? createCpuBrain(rng, 1) : null;
  game.screen = 'fight';
  game.paused = false;
  audio.unlock();
  audio.playRound();
}

function resetFightersForRound(a, b) {
  resetFighterForRound(a, b, 440);
  resetFighterForRound(b, a, 840);
}

function stepFight() {
  const world = game.world;
  const [a, b] = world.fighters;

  if (world.hitstop > 0) {
    world.hitstop--;
    updateParticles(world);
    return;
  }

  // Ghost HP menyusul HP asli secara perlahan.
  world.ghostHp[0] += (a.hp - world.ghostHp[0]) * 0.06;
  world.ghostHp[1] += (b.hp - world.ghostHp[1]) * 0.06;

  const pads = input.readPads();
  const pad1 = pads.p1;
  let pad2 = pads.p2;
  if (game.cpu) pad2 = game.cpu.decide(b, a, world);

  if (world.phase === 'intro') {
    world.phaseFrame++;
    updateFighter(a, { left: false, right: false, up: false, down: false, jab: false, kick: false, heavy: false, special: false }, b, world);
    updateFighter(b, { left: false, right: false, up: false, down: false, jab: false, kick: false, heavy: false, special: false }, a, world);
    // Selama intro kedua petarung diam menghadap lawan.
    a.state = 'idle';
    b.state = 'idle';
    if (world.phaseFrame >= 100) {
      world.phase = 'fight';
      world.phaseFrame = 0;
    }
  } else if (world.phase === 'fight') {
    updateFighter(a, pad1, b, world);
    updateFighter(b, pad2, a, world);
    resolveCombat(world);
    updateProjectiles(world);
    for (const p of world.projectiles) p.spin = (p.spin || 0) + 0.2;
    updateRoundTimer(world);
    checkKnockout(world);
  } else if (world.phase === 'roundEnd') {
    world.phaseFrame++;
    if (world.phaseFrame === 1) {
      // Percikan kemenangan kecil di sekitar pemenang.
      if (world.roundWinner) {
        for (let i = 0; i < 12; i++) {
          world.particles.push({
            kind: 'ember',
            x: world.roundWinner.x + (rng() - 0.5) * 120,
            y: GROUND_Y - rng() * 120,
            vx: (rng() - 0.5) * 0.6,
            vy: -0.8 - rng() * 1.2,
            life: 50,
            maxLife: 80,
            color: world.roundWinner.def.colors.glow,
            size: 2 + rng() * 2.5,
          });
        }
      }
    }
    if (world.phaseFrame >= 170) {
      if (world.winner) {
        // Pertandingan selesai: tunggu input rematch / kembali.
        return;
      }
      startNextRound(world, resetFightersForRound);
      audio.playRound();
    }
  }

  updateParticles(world);
  if (world.shake > 0) world.shake *= 0.86;
  if (world.shake < 0.3) world.shake = 0;
}

function render() {
  const world = game.world;
  ctx.save();
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);

  if (game.screen === 'title') {
    drawTitleScreen(ctx, input.mouse, game.frame);
  } else if (game.screen === 'help') {
    drawHelpScreen(ctx, input.mouse);
  } else if (game.screen === 'select') {
    drawSelectScreen(ctx, input.mouse, game.mode, game.selectedP1);
  } else {
    // Layar bertarung / jeda: gambar dunia dulu.
    const shakeX = world.shake > 0 ? (rng() - 0.5) * world.shake : 0;
    const shakeY = world.shake > 0 ? (rng() - 0.5) * world.shake : 0;
    ctx.translate(shakeX, shakeY);
    drawStage(ctx, world, game.frame);
    for (const p of world.projectiles) drawProjectile(ctx, p);
    // Petarung yang lebih rendah (melompat) digambar belakangan.
    const ordered = [...world.fighters].sort((x, y) => x.y - y.y);
    for (const f of ordered) drawFighter(ctx, f, game.frame);
    drawParticles(ctx, world);
    drawPopups(ctx, world);
    ctx.translate(-shakeX, -shakeY);
    drawHud(ctx, world);
    drawBanner(ctx, world);
    if (world.phase === 'fight') drawFightHints(ctx);
    if (game.screen === 'paused') {
      drawPauseScreen(ctx, input.mouse);
    }
  }
  ctx.restore();
}

// ---------- mode screenshot deterministik ----------

if (shotName) {
  const world = buildShotWorld(shotName, rng, FIGHTER_DEFS.raka, FIGHTER_DEFS.lira);
  if (world) {
    game.world = world;
    game.screen = 'fight';
    game.frame = 30;
    render();
    window.__emberClashShotReady = true;
    document.title = `Ember Clash — shot ${shotName}`;
  } else {
    document.title = 'Ember Clash — unknown shot';
  }
} else {
  // ---------- loop permainan normal ----------
  const world = createWorld(rng);
  wireWorld(world);
  const a = makeFighter(FIGHTER_DEFS.raka, 1, 440);
  const b = makeFighter(FIGHTER_DEFS.lira, 2, 840);
  world.fighters = [a, b];
  world.ghostHp = [a.hp, b.hp];
  world.timer = ROUND_TIME;
  game.world = world;

  let last = performance.now();
  let acc = 0;
  const STEP = 1000 / 60;

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(100, now - last);
    last = now;
    acc += dt;
    let steps = 0;
    while (acc >= STEP && steps < 4) {
      acc -= STEP;
      steps++;
      game.frame++;
      handleGlobalKeys();
      if (game.screen === 'fight' && !game.paused) stepFight();
      handleScreenInput();
      input.endFrame();
    }
    render();
  }
  requestAnimationFrame(frame);
}

function handleGlobalKeys() {
  if (input.keyPressed('KeyM')) {
    audio.toggleMute();
  }
  if (game.screen === 'fight' || game.screen === 'paused') {
    // Esc saat pertandingan sudah berakhir = kembali ke judul, bukan jeda.
    const matchOver = game.world && game.world.winner;
    if ((input.keyPressed('KeyP') || input.keyPressed('Escape')) && !matchOver) {
      if (game.screen === 'fight') {
        game.screen = 'paused';
        game.paused = true;
      } else {
        game.screen = 'fight';
        game.paused = false;
      }
    }
    if (game.world && game.world.winner && input.keyPressed('KeyR')) {
      game.world.fighters[0].wins = 0;
      game.world.fighters[1].wins = 0;
      startNextRound(game.world, resetFightersForRound);
      game.world.round = 1;
      audio.playRound();
    }
  }
}

function handleScreenInput() {
  const mouse = input.mouse;
  if (game.screen === 'title') {
    const buttons = {
      onePlayer: { x: VIEW_W / 2 - 260, y: 300, w: 520, h: 62 },
      twoPlayer: { x: VIEW_W / 2 - 260, y: 374, w: 520, h: 62 },
      howTo: { x: VIEW_W / 2 - 260, y: 448, w: 520, h: 50 },
    };
    const start = (mode) => {
      game.mode = mode;
      game.screen = 'select';
      game.selectedP1 = 'raka';
      audio.unlock();
      audio.playSelect();
    };
    if (input.keyPressed('Digit1')) start('1p');
    else if (input.keyPressed('Digit2')) start('2p');
    else if (mouse.clicked && pointInRect(mouse.clickX, mouse.clickY, buttons.onePlayer)) start('1p');
    else if (mouse.clicked && pointInRect(mouse.clickX, mouse.clickY, buttons.twoPlayer)) start('2p');
    else if (mouse.clicked && pointInRect(mouse.clickX, mouse.clickY, buttons.howTo)) game.screen = 'help';
  } else if (game.screen === 'help') {
    const back = { x: VIEW_W / 2 - 130, y: 600, w: 260, h: 52 };
    if (input.keyPressed('Escape') || (mouse.clicked && pointInRect(mouse.clickX, mouse.clickY, back))) {
      game.screen = 'title';
    }
  } else if (game.screen === 'select') {
    const cards = {
      raka: { x: 190, y: 160, w: 420, h: 400 },
      lira: { x: 710, y: 160, w: 420, h: 400 },
    };
    if (input.keyPressed('ArrowLeft') || input.keyPressed('KeyA')) game.selectedP1 = 'raka';
    if (input.keyPressed('ArrowRight') || input.keyPressed('KeyD')) game.selectedP1 = 'lira';
    if (mouse.clicked) {
      if (pointInRect(mouse.clickX, mouse.clickY, cards.raka)) game.selectedP1 = 'raka';
      else if (pointInRect(mouse.clickX, mouse.clickY, cards.lira)) game.selectedP1 = 'lira';
      else if (game.selectedP1) { /* klik di luar kartu: tidak memilih */ }
    }
    const confirm = input.keyPressed('Enter') || input.keyPressed('Space');
    const clickedCard = mouse.clicked && (pointInRect(mouse.clickX, mouse.clickY, cards.raka) || pointInRect(mouse.clickX, mouse.clickY, cards.lira));
    if (confirm || clickedCard) {
      game.p1Def = FIGHTER_DEFS[game.selectedP1];
      game.p2Def = FIGHTER_DEFS[game.selectedP1 === 'raka' ? 'lira' : 'raka'];
      newMatch();
    }
    if (input.keyPressed('Escape')) game.screen = 'title';
  } else if (game.screen === 'paused') {
    const resume = { x: VIEW_W / 2 - 160, y: 320, w: 320, h: 56 };
    const quit = { x: VIEW_W / 2 - 160, y: 390, w: 320, h: 56 };
    if (mouse.clicked && pointInRect(mouse.clickX, mouse.clickY, resume)) {
      game.screen = 'fight';
      game.paused = false;
    } else if (mouse.clicked && pointInRect(mouse.clickX, mouse.clickY, quit)) {
      game.screen = 'title';
      game.paused = false;
    }
  } else if (game.screen === 'fight') {
    if (input.keyPressed('Escape') && game.world && game.world.winner) {
      game.screen = 'title';
    }
  }
}

window.__emberClash = game;
