// Ember Clash — hud.js
// Antarmuka pertarungan: health bar + ghost bar, nama, timer, pip ronde,
// meter spesial, dan banner tengah (ROUND / FIGHT! / K.O. / pemenang).

import { GROUND_Y, HUD, MAX_HP, ROUNDS_TO_WIN, VIEW_W } from './config.js';
import { hpRatio } from './combat.js';

function drawHealthBar(ctx, x, y, w, h, ratio, ghostRatio, alignRight) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w - 10, y + h);
  ctx.lineTo(x + 10, y + h);
  ctx.closePath();
  ctx.fillStyle = HUD.hpBack;
  ctx.fill();
  ctx.strokeStyle = 'rgba(247, 234, 215, 0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.clip();
  // Ghost bar (bekas damage, putih) menyusul turun.
  const ghostW = (w - 16) * ghostRatio;
  const hpW = (w - 16) * ratio;
  ctx.fillStyle = HUD.hpGhost;
  if (alignRight) ctx.fillRect(x + w - 8 - ghostW, y + 3, ghostW, h - 6);
  else ctx.fillRect(x + 8, y + 3, ghostW, h - 6);
  // Bar utama: kuning, merah saat kritis.
  ctx.fillStyle = ratio <= 0.25 ? HUD.hpLow : HUD.hpFull;
  if (alignRight) ctx.fillRect(x + w - 8 - hpW, y + 3, hpW, h - 6);
  else ctx.fillRect(x + 8, y + 3, hpW, h - 6);
  ctx.restore();
}

function drawMeterBar(ctx, x, y, w, h, ratio, alignRight) {
  ctx.save();
  ctx.fillStyle = 'rgba(20, 10, 20, 0.7)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(247, 234, 215, 0.5)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y, w, h);
  const fill = (w - 4) * ratio;
  ctx.fillStyle = ratio >= 0.5 ? HUD.meterFull : HUD.meter;
  if (alignRight) ctx.fillRect(x + w - 2 - fill, y + 2, fill, h - 4);
  else ctx.fillRect(x + 2, y + 2, fill, h - 4);
  ctx.restore();
}

function drawRoundPips(ctx, cx, y, wins, color) {
  for (let i = 0; i < ROUNDS_TO_WIN; i++) {
    ctx.beginPath();
    ctx.arc(cx + i * 22, y, 8, 0, Math.PI * 2);
    ctx.fillStyle = i < wins ? color : 'rgba(247, 234, 215, 0.25)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(247, 234, 215, 0.7)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

export function drawHud(ctx, world) {
  const [a, b] = world.fighters;
  const ghostA = world.ghostHp ? world.ghostHp[0] : a.hp;
  const ghostB = world.ghostHp ? world.ghostHp[1] : b.hp;

  // Nama petarung.
  ctx.save();
  ctx.textBaseline = 'alphabetic';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillStyle = HUD.text;
  ctx.textAlign = 'left';
  ctx.fillText(a.def.name, 56, 44);
  ctx.textAlign = 'right';
  ctx.fillText(b.def.name, VIEW_W - 56, 44);

  // Health bar kiri & kanan.
  drawHealthBar(ctx, 52, 52, 480, 24, hpRatio(a), Math.max(0, ghostA) / MAX_HP, false);
  drawHealthBar(ctx, VIEW_W - 532, 52, 480, 24, hpRatio(b), Math.max(0, ghostB) / MAX_HP, true);

  // Pip ronde di bawah tiap bar.
  drawRoundPips(ctx, 66, 92, a.wins, a.def.colors.glow);
  drawRoundPips(ctx, VIEW_W - 108, 92, b.wins, b.def.colors.glow);

  // Timer di tengah.
  ctx.fillStyle = HUD.timerBg;
  ctx.beginPath();
  ctx.arc(VIEW_W / 2, 66, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(247, 234, 215, 0.7)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = world.timer <= 10 ? '#ff5a3c' : HUD.text;
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(world.timer), VIEW_W / 2, 78);

  // Meter spesial di bawah arena.
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = HUD.textDim;
  ctx.fillText('METER P1 — tekan T untuk jurus', 56, GROUND_Y + 42);
  drawMeterBar(ctx, 56, GROUND_Y + 50, 300, 14, a.meter / 100, false);
  ctx.textAlign = 'right';
  ctx.fillText('METER P2 — tekan Shift kanan', VIEW_W - 56, GROUND_Y + 42);
  drawMeterBar(ctx, VIEW_W - 356, GROUND_Y + 50, 300, 14, b.meter / 100, true);
  if (a.meter >= 50) {
    ctx.fillStyle = HUD.meterFull;
    ctx.textAlign = 'left';
    ctx.fillText('JURUS SIAP!', 362, GROUND_Y + 63);
  }
  if (b.meter >= 50) {
    ctx.fillStyle = HUD.meterFull;
    ctx.textAlign = 'right';
    ctx.fillText('JURUS SIAP!', VIEW_W - 362, GROUND_Y + 63);
  }

  // Nomor ronde kecil di tengah bawah.
  ctx.fillStyle = HUD.textDim;
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`RONDE ${world.round}`, VIEW_W / 2, GROUND_Y + 62);
  ctx.restore();
}

export function drawBanner(ctx, world) {
  const [a, b] = world.fighters;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (world.phase === 'intro') {
    const t = world.phaseFrame;
    if (t < 50) {
      drawBannerText(ctx, `RONDE ${world.round}`, VIEW_W / 2, 300, 64);
    } else if (t < 100) {
      drawBannerText(ctx, 'FIGHT!', VIEW_W / 2, 300, 84);
    }
  } else if (world.phase === 'roundEnd') {
    const t = world.phaseFrame;
    if (world.roundWinner) {
      if (t < 70) {
        drawBannerText(ctx, 'K.O.', VIEW_W / 2, 280, 110, '#ff5a3c');
      } else if (world.winner) {
        drawBannerText(ctx, 'K.O.', VIEW_W / 2, 210, 58, '#ff5a3c');
        drawBannerText(ctx, `${world.winner.def.name} WINS!`, VIEW_W / 2, 300, 72);
        ctx.font = 'bold 22px system-ui, sans-serif';
        ctx.fillStyle = HUD.textDim;
        ctx.fillText('Tekan R untuk rematch · Esc ke judul', VIEW_W / 2, 380);
      } else {
        drawBannerText(ctx, `${world.roundWinner.def.name} MENANG RONDE ${world.round}`, VIEW_W / 2, 280, 56);
      }
    } else {
      drawBannerText(ctx, 'SERI — RONDE DIULANG', VIEW_W / 2, 300, 56);
    }
  }
  ctx.restore();
}

function drawBannerText(ctx, text, x, y, size, color = '#f7ead7') {
  ctx.font = `bold ${size}px system-ui, sans-serif`;
  ctx.lineWidth = Math.max(6, size / 8);
  ctx.strokeStyle = 'rgba(20, 8, 20, 0.85)';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

export function drawFightHints(ctx) {
  ctx.save();
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(247, 234, 215, 0.55)';
  ctx.textAlign = 'center';
  ctx.fillText('P1: A/D gerak · W lompat · tahan arah menjauh = block · F jab · G tendangan · H berat · T jurus', 640, 692);
  ctx.fillText('P2: Panah gerak · , jab · . tendangan · / berat · Shift kanan jurus · P jeda · M suara', 640, 709);
  ctx.restore();
}
