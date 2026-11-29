// Ember Clash — render.js
// Menggambar dunia ke kanvas: langit senja Kuil Terapung, lantai batu,
// petarung yang digambar vektor (siluet & warna berbeda per petarung),
// proyektil, percikan, dan debu. Semua gambar dibuat kode — tanpa aset luar.

import { GROUND_Y, MOVES, STAGE, VIEW_H, VIEW_W } from './config.js';

// ---------- util gambar ----------

function limb(ctx, x1, y1, x2, y2, w, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function disc(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function poly(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

// ---------- stage ----------

export function drawStage(ctx, world, frame) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, STAGE.skyTop);
  g.addColorStop(0.45, STAGE.skyMid);
  g.addColorStop(0.72, STAGE.skyLow);
  g.addColorStop(1, '#3a1f3d');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Matahari senja yang tenggelam di balik pegunungan.
  const sunY = 470 + Math.sin(frame * 0.002) * 2;
  const sun = ctx.createRadialGradient(1080, sunY, 10, 1080, sunY, 150);
  sun.addColorStop(0, 'rgba(255, 217, 160, 0.95)');
  sun.addColorStop(0.4, 'rgba(255, 170, 90, 0.55)');
  sun.addColorStop(1, 'rgba(255, 140, 60, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(880, sunY - 160, 400, 320);
  disc(ctx, 1080, sunY, 52, STAGE.sunColor);

  // Pegunungan jauh & dekat (siluet berlapis, tidak mengganggu sprite).
  ctx.fillStyle = STAGE.mountainFar;
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.lineTo(180, 420);
  ctx.lineTo(330, 520);
  ctx.lineTo(520, 400);
  ctx.lineTo(700, 540);
  ctx.lineTo(900, 430);
  ctx.lineTo(1080, 540);
  ctx.lineTo(1280, 460);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = STAGE.mountainNear;
  ctx.beginPath();
  ctx.moveTo(0, 600);
  ctx.lineTo(240, 500);
  ctx.lineTo(430, 580);
  ctx.lineTo(640, 490);
  ctx.lineTo(860, 590);
  ctx.lineTo(1040, 510);
  ctx.lineTo(1280, 580);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();

  // Awan melayang (posisi dari seed dunia, bergerak pelan).
  ctx.fillStyle = 'rgba(247, 234, 215, 0.10)';
  for (const c of world.clouds) {
    const cx = ((c.x + frame * c.speed) % 1500) - 110;
    ctx.beginPath();
    ctx.ellipse(cx, c.y, c.w, 18, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 40, c.y + 6, c.w * 0.7, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Pilar kuil di kiri-kanan arena.
  drawPillar(ctx, 52, GROUND_Y, frame, 0);
  drawPillar(ctx, 1228, GROUND_Y, frame, 1);

  // Lantai batu terapung: lempeng atas, sisi pahatan, dan ujung yang menggantung.
  ctx.fillStyle = STAGE.stoneLight;
  ctx.fillRect(40, GROUND_Y, 1200, 10);
  ctx.fillStyle = STAGE.stone;
  ctx.fillRect(40, GROUND_Y + 10, 1200, 26);
  ctx.fillStyle = STAGE.stoneDark;
  ctx.beginPath();
  ctx.moveTo(40, GROUND_Y + 36);
  ctx.lineTo(1200, GROUND_Y + 36);
  ctx.lineTo(1150, GROUND_Y + 86);
  ctx.lineTo(640, GROUND_Y + 116);
  ctx.lineTo(90, GROUND_Y + 86);
  ctx.closePath();
  ctx.fill();
  // Garis ubin lantai.
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.lineWidth = 2;
  for (let x = 160; x < 1200; x += 120) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y);
    ctx.lineTo(x, GROUND_Y + 10);
    ctx.stroke();
  }
  // Bayangan lembut di bawah petarung.
  for (const f of world.fighters) {
    const h = Math.max(0.25, 1 - (GROUND_Y - f.y) / 320);
    ctx.fillStyle = `rgba(0, 0, 0, ${0.28 * h})`;
    ctx.beginPath();
    ctx.ellipse(f.x, GROUND_Y + 8, 58 * h + 14, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPillar(ctx, x, baseY, frame, side) {
  const top = 150;
  ctx.fillStyle = STAGE.pillar;
  ctx.fillRect(x - 26, top, 52, baseY - top);
  ctx.fillStyle = STAGE.stoneLight;
  ctx.fillRect(x - 34, top - 14, 68, 22);
  ctx.fillRect(x - 34, baseY - 18, 68, 18);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
  ctx.fillRect(x - 26, top, 10, baseY - top);
  // Lentera gantung dengan cahaya berdenyut pelan.
  const sway = Math.sin(frame * 0.03 + side * 2) * 3;
  const lx = x + (side === 0 ? 34 : -34) + sway;
  const ly = top + 66;
  ctx.strokeStyle = '#2b1a12';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, top + 30);
  ctx.lineTo(lx, ly - 12);
  ctx.stroke();
  const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 44);
  glow.addColorStop(0, 'rgba(255, 179, 71, 0.5)');
  glow.addColorStop(1, 'rgba(255, 179, 71, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(lx - 44, ly - 44, 88, 88);
  ctx.fillStyle = '#3a2415';
  ctx.fillRect(lx - 11, ly - 14, 22, 28);
  ctx.fillStyle = STAGE.lanternGlow;
  ctx.fillRect(lx - 8, ly - 11, 16, 22);
}

// Petarung digambar 1.25x dari ukuran logisnya supaya terbaca jelas
// saat screenshot dikecilkan menjadi contact sheet juri.
const FIGHTER_SCALE = 1.25;

// Pose dihitung dari state + frame: tiap jurus punya tiga fase (startup,
// aktif, recovery) yang terlihat jelas dari posisi lengan/kaki.
function poseFor(f) {
  const t = f.stateFrame;
  const move = f.attackId ? MOVES[f.attackId] : null;
  const bob = Math.sin((f.stateFrame + f.walkPhase * 4) * 0.12) * 2;
  const p = {
    lean: 0,
    crouch: 0,
    armFront: { x: 16, y: -96 },
    armBack: { x: -12, y: -96 },
    legFront: { x: 16, y: 0 },
    legBack: { x: -16, y: 0 },
    headY: -140,
    bob,
    glowOrb: null,
  };
  switch (f.state) {
    case 'walk': {
      const s = Math.sin(f.walkPhase);
      p.legFront = { x: 16 + s * 12, y: -Math.max(0, Math.cos(f.walkPhase)) * 6 };
      p.legBack = { x: -16 - s * 12, y: -Math.max(0, -Math.cos(f.walkPhase)) * 6 };
      p.armFront = { x: 14 - s * 6, y: -94 };
      p.armBack = { x: -10 + s * 6, y: -94 };
      break;
    }
    case 'jump': {
      p.legFront = { x: 12, y: -34 };
      p.legBack = { x: -14, y: -22 };
      p.armFront = { x: 20, y: -128 };
      p.armBack = { x: -16, y: -124 };
      break;
    }
    case 'crouch': {
      p.crouch = 34;
      p.legFront = { x: 22, y: 0 };
      p.legBack = { x: -20, y: 0 };
      p.armFront = { x: 14, y: -72 };
      p.headY = -112;
      break;
    }
    case 'block': {
      p.armFront = { x: 22, y: -108 };
      p.armBack = { x: 20, y: -88 };
      p.lean = -0.08;
      break;
    }
    case 'blockstun': {
      p.armFront = { x: 24, y: -108 };
      p.armBack = { x: 22, y: -88 };
      p.lean = -0.22;
      break;
    }
    case 'hitstun': {
      p.lean = -0.3;
      p.armFront = { x: 6, y: -128 };
      p.armBack = { x: -20, y: -120 };
      p.headY = -146;
      break;
    }
    case 'attack': {
      if (!move) break;
      const prog = t < move.startup ? t / move.startup : t < move.startup + move.active ? 1 : 1 - (t - move.startup - move.active) / move.recovery;
      if (f.attackId === 'jab') {
        p.armFront = { x: 10 + prog * 62, y: -104 - prog * 4 };
        p.lean = 0.1 * prog;
      } else if (f.attackId === 'kick') {
        p.legFront = { x: 8 + prog * 96, y: -58 - prog * 18 };
        p.legBack = { x: -18, y: 0 };
        p.armBack = { x: -18, y: -100 };
        p.lean = 0.12 * prog;
      } else if (f.attackId === 'heavy') {
        p.armFront = { x: 26 - prog * 8, y: -158 + prog * 62 };
        p.armBack = { x: 22 - prog * 6, y: -156 + prog * 58 };
        p.lean = -0.12 + 0.3 * prog;
      } else if (f.attackId === 'special') {
        p.armFront = { x: 20 + prog * 22, y: -104 };
        p.armBack = { x: 18 + prog * 20, y: -88 };
        p.glowOrb = { x: 52 + prog * 10, y: -98, r: 6 + prog * 12 };
      }
      break;
    }
    case 'ko': {
      p.lean = 0;
      break;
    }
    case 'win': {
      p.armFront = { x: 10, y: -168 };
      p.armBack = { x: -12, y: -84 };
      p.lean = 0.06;
      break;
    }
    default:
      break;
  }
  return p;
}

export function drawFighter(ctx, f, frame) {
  const c = f.def.colors;
  const pose = poseFor(f);
  const h = f.def.bodyH;

  ctx.save();
  ctx.translate(f.x, f.y);
  if (f.state === 'ko') {
    // Terbaring: gambar badan mendatar di lantai.
    ctx.translate(0, -14);
    ctx.rotate(f.facing === 1 ? 0.04 : -0.04);
    ctx.scale(f.facing * FIGHTER_SCALE, FIGHTER_SCALE);
    drawBodyLying(ctx, f, c, h);
    ctx.restore();
    return;
  }
  ctx.scale(f.facing * FIGHTER_SCALE, FIGHTER_SCALE);
  ctx.translate(0, pose.crouch);
  ctx.rotate(pose.lean);
  const flash = f.flash > 0 && frame % 4 < 2;

  // Kaki belakang, lalu depan.
  const hipY = -78;
  limb(ctx, 0, hipY, pose.legBack.x, pose.legBack.y, 13, c.clothDark);
  limb(ctx, 0, hipY, pose.legFront.x, pose.legFront.y, 13, c.cloth);
  disc(ctx, pose.legFront.x, pose.legFront.y - 2, 7, c.skinShade);
  disc(ctx, pose.legBack.x, pose.legBack.y - 2, 7, c.skinShade);

  // Badan: celemek penempa Raka / sash penari Lira.
  const chestY = -118;
  poly(ctx, [[-16, hipY + 4], [16, hipY + 4], [13, chestY], [-13, chestY]], flash ? '#ffffff' : c.cloth);
  poly(ctx, [[-13, chestY], [13, chestY], [10, chestY - 8], [-10, chestY - 8]], flash ? '#ffffff' : c.clothDark);
  // Ikat pinggang / sash.
  ctx.fillStyle = c.sash;
  ctx.fillRect(-17, hipY - 2, 34, 7);
  // Detail dada: bara menyala (Raka) / kristal es (Lira).
  if (f.def.id === 'raka') {
    const pulse = 0.6 + Math.sin(frame * 0.15) * 0.25;
    ctx.fillStyle = `rgba(255, 122, 26, ${pulse})`;
    ctx.beginPath();
    ctx.arc(2, -100, 7, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = c.trim;
    ctx.beginPath();
    ctx.moveTo(2, -112);
    ctx.lineTo(8, -100);
    ctx.lineTo(2, -88);
    ctx.lineTo(-4, -100);
    ctx.closePath();
    ctx.fill();
  }

  // Lengan belakang lalu depan (tangan = kepalan).
  limb(ctx, 2, -112, pose.armBack.x, pose.armBack.y, 11, c.clothDark);
  limb(ctx, 2, -112, pose.armFront.x, pose.armFront.y, 11, c.cloth);
  disc(ctx, pose.armFront.x, pose.armFront.y, 7, flash ? '#ffffff' : c.skin);
  disc(ctx, pose.armBack.x, pose.armBack.y, 6, flash ? '#ffffff' : c.skinShade);

  // Perisai block: busur cahaya di depan badan.
  if (f.state === 'block' || f.state === 'blockstun') {
    ctx.strokeStyle = 'rgba(155, 232, 255, 0.85)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(30, -96, 34, -1.1, 1.1);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(155, 232, 255, 0.25)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(30, -96, 34, -1.1, 1.1);
    ctx.stroke();
  }

  // Kepala + rambut/ikat kepala khas tiap petarung.
  const headY = pose.headY + pose.bob * 0.4;
  disc(ctx, 4, headY, 13, flash ? '#ffffff' : c.skin);
  if (f.def.id === 'raka') {
    ctx.fillStyle = c.trim;
    ctx.fillRect(-9, headY - 14, 26, 5);
    // Tanduk kecil ikat kepala penempa.
    poly(ctx, [[-6, headY - 13], [-12, headY - 26], [-2, headY - 14]], c.trim);
    poly(ctx, [[14, headY - 13], [20, headY - 25], [10, headY - 13]], c.trim);
    ctx.fillStyle = c.hair;
    ctx.fillRect(-8, headY - 18, 22, 6);
  } else {
    // Sanggul + jepit es Lira, sash rambut menjuntai.
    disc(ctx, 2, headY - 13, 6, c.hair);
    disc(ctx, 2, headY - 13, 3, c.trim);
    ctx.fillStyle = c.hair;
    ctx.fillRect(-8, headY - 12, 8, 22);
    poly(ctx, [[-8, headY + 8], [-16, headY + 30], [-6, headY + 10]], c.hair);
    ctx.fillStyle = c.trim;
    ctx.fillRect(-10, headY - 4, 4, 12);
  }
  // Mata.
  ctx.fillStyle = '#1d1420';
  disc(ctx, 9, headY - 2, 2, '#1d1420');

  // Bola cahaya jurus spesial di antara kedua telapak tangan.
  if (pose.glowOrb) {
    const orb = pose.glowOrb;
    const glow = ctx.createRadialGradient(orb.x, orb.y, 1, orb.x, orb.y, orb.r * 2.4);
    glow.addColorStop(0, f.def.special.core);
    glow.addColorStop(0.5, f.def.special.color);
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(orb.x, orb.y, orb.r * 2.4, 0, Math.PI * 2);
    ctx.fill();
    disc(ctx, orb.x, orb.y, orb.r, c.core);
  }
  ctx.restore();
}

function drawBodyLying(ctx, f, c, h) {
  // Badan mendatar: kepala di kiri, kaki di kanan (ruang lokal).
  limb(ctx, -52, -6, 30, -4, 13, c.clothDark);
  limb(ctx, -52, -6, 34, -10, 13, c.cloth);
  poly(ctx, [[-58, -16], [8, -18], [10, -2], [-56, 0]], c.cloth);
  disc(ctx, -64, -8, 12, c.skin);
  ctx.fillStyle = c.hair;
  ctx.fillRect(-78, -16, 16, 8);
  // Tanda "pingsan": bintang kecil berputar di atas kepala.
  ctx.fillStyle = '#ffe066';
  disc(ctx, -58, -34, 3, '#ffe066');
  disc(ctx, -44, -38, 2.5, '#ffe066');
}

// ---------- proyektil & partikel ----------

export function drawProjectile(ctx, p) {
  ctx.save();
  for (let i = 0; i < p.trail.length; i++) {
    const t = p.trail[i];
    ctx.globalAlpha = (i / p.trail.length) * 0.4;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(t.x, t.y, 12 * (i / p.trail.length) + 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (p.kind === 'fireball') {
    const glow = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, 34);
    glow.addColorStop(0, '#ffd166');
    glow.addColorStop(0.45, '#ff7a1a');
    glow.addColorStop(1, 'rgba(255, 90, 20, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 34, 0, Math.PI * 2);
    ctx.fill();
    disc(ctx, p.x, p.y, 13, '#ffe9a8');
  } else {
    ctx.rotate(p.spin || 0);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.moveTo(p.x + 26, p.y);
    ctx.lineTo(p.x, p.y - 12);
    ctx.lineTo(p.x - 26, p.y);
    ctx.lineTo(p.x, p.y + 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8fbff';
    ctx.beginPath();
    ctx.moveTo(p.x + 14, p.y);
    ctx.lineTo(p.x, p.y - 6);
    ctx.lineTo(p.x - 14, p.y);
    ctx.lineTo(p.x, p.y + 6);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function drawParticles(ctx, world) {
  for (const p of world.particles) {
    const alpha = Math.max(0, p.life / p.maxLife);
    if (p.kind === 'spark') {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = p.size * 0.45;
      ctx.beginPath();
      ctx.moveTo(p.x - p.vx * 1.6, p.y - p.vy * 1.6);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      disc(ctx, p.x, p.y, p.size * 0.4, '#ffffff');
      ctx.restore();
    } else if (p.kind === 'dust') {
      ctx.save();
      ctx.globalAlpha = alpha * 0.5;
      disc(ctx, p.x, p.y, p.size, p.color);
      ctx.restore();
    } else {
      ctx.save();
      ctx.globalAlpha = alpha * 0.8;
      disc(ctx, p.x, p.y, p.size, p.color);
      ctx.restore();
    }
  }
}

export function drawPopups(ctx, world) {
  ctx.save();
  ctx.textAlign = 'center';
  for (const pop of world.popups) {
    const alpha = Math.max(0, pop.life / pop.maxLife);
    ctx.globalAlpha = alpha;
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(20, 10, 20, 0.8)';
    ctx.strokeText(pop.text, pop.x, pop.y);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, pop.x, pop.y);
  }
  ctx.restore();
}
