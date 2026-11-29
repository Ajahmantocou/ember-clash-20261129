// Ember Clash — screens.js
// Layar di luar pertarungan: judul, pilih petarung, cara main, dan jeda.
// Semua tombol digambar di kanvas dan bisa diklik dengan mouse.

import { FIGHTER_DEFS, STAGE, VIEW_H, VIEW_W } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawButton(ctx, rect, label, hovered, sub) {
  ctx.save();
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10);
  ctx.fillStyle = hovered ? '#ffb347' : 'rgba(20, 10, 20, 0.72)';
  ctx.fill();
  ctx.strokeStyle = hovered ? '#ffd166' : 'rgba(247, 234, 215, 0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = hovered ? '#241428' : '#f7ead7';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 - (sub ? 8 : 0));
  if (sub) {
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillStyle = hovered ? '#4a2d1a' : '#c9b8a3';
    ctx.fillText(sub, rect.x + rect.w / 2, rect.y + rect.h / 2 + 18);
  }
  ctx.restore();
}

export function pointInRect(px, py, rect) {
  return px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
}

// ---- layar judul ----

export function drawTitleScreen(ctx, mouse, frame) {
  ctx.save();
  // Latar senja gelap di atas stage.
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#1d1233');
  g.addColorStop(0.55, '#5a2a4e');
  g.addColorStop(1, '#a34a2e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Dua siluet petarung saling berhadapan di tepi bawah layar.
  ctx.globalAlpha = 0.9;
  drawTitleFighter(ctx, FIGHTER_DEFS.raka, 150, 660, 1, frame, 0.9);
  drawTitleFighter(ctx, FIGHTER_DEFS.lira, 1130, 660, -1, frame, 0.9);
  ctx.globalAlpha = 1;

  ctx.textAlign = 'center';
  ctx.font = 'bold 92px system-ui, sans-serif';
  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(20, 8, 20, 0.9)';
  ctx.strokeText('EMBER CLASH', VIEW_W / 2, 150);
  const titleGrad = ctx.createLinearGradient(0, 80, 0, 160);
  titleGrad.addColorStop(0, '#ffe066');
  titleGrad.addColorStop(0.5, '#ff7a1a');
  titleGrad.addColorStop(1, '#ff5a3c');
  ctx.fillStyle = titleGrad;
  ctx.fillText('EMBER CLASH', VIEW_W / 2, 150);

  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillStyle = '#f7ead7';
  ctx.fillText('— Duel di Kuil Senja —', VIEW_W / 2, 196);
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillStyle = '#c9b8a3';
  ctx.fillText('Dua penempa nasib. Satu kuil terapung. Tiga ronde untuk membuktikan siapa yang membaca lawan lebih baik.', VIEW_W / 2, 228);

  const buttons = {
    onePlayer: { x: VIEW_W / 2 - 260, y: 300, w: 520, h: 62 },
    twoPlayer: { x: VIEW_W / 2 - 260, y: 374, w: 520, h: 62 },
    howTo: { x: VIEW_W / 2 - 260, y: 448, w: 520, h: 50 },
  };
  drawButton(ctx, buttons.onePlayer, '1 PEMAIN — LAWAN CPU', pointInRect(mouse.x, mouse.y, buttons.onePlayer), 'Lira dikendalikan komputer');
  drawButton(ctx, buttons.twoPlayer, '2 PEMAIN — LOKAL', pointInRect(mouse.x, mouse.y, buttons.twoPlayer), 'Satu keyboard, dua petarung');
  drawButton(ctx, buttons.howTo, 'CARA MAIN', pointInRect(mouse.x, mouse.y, buttons.howTo));

  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(247, 234, 215, 0.75)';
  ctx.fillText('P1: A/D · W · F/G/H/T      P2: Panah · , . / · Shift kanan      M: suara      Klik tombol atau tekan 1 / 2', VIEW_W / 2, 556);
  ctx.fillText('Best-of-3 · 60 detik per ronde · Block dengan menahan arah menjauh dari lawan', VIEW_W / 2, 582);
  ctx.fillText('Game orisinal — dibuat dari nol untuk bounty Make.fun "best two-player fighting game".', VIEW_W / 2, 640);
  ctx.restore();
  return buttons;
}

function drawTitleFighter(ctx, def, x, y, facing, frame, scale = 1) {
  const c = def.colors;
  const bob = Math.sin(frame * 0.05 + x) * 3;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(facing * scale, scale);
  // Siluet sederhana: badan, kepala, lengan siap.
  ctx.fillStyle = c.cloth;
  ctx.beginPath();
  ctx.moveTo(-20, 0);
  ctx.lineTo(20, 0);
  ctx.lineTo(15, -80);
  ctx.lineTo(-15, -80);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = c.sash;
  ctx.fillRect(-21, -26, 42, 8);
  ctx.strokeStyle = c.cloth;
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(4, -72);
  ctx.lineTo(26, -46);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-2, -72);
  ctx.lineTo(-22, -52);
  ctx.stroke();
  ctx.fillStyle = c.skin;
  ctx.beginPath();
  ctx.arc(4, -96, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = c.glow;
  ctx.beginPath();
  ctx.arc(4, -96, 15, 0, Math.PI * 2);
  ctx.globalAlpha = 0.25;
  ctx.fill();
  ctx.globalAlpha = 0.9;
  ctx.restore();
}

// ---- layar pilih petarung ----

export function drawSelectScreen(ctx, mouse, mode, selectedP1) {
  ctx.save();
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#1d1233');
  g.addColorStop(1, '#5a2a4e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  ctx.textAlign = 'center';
  ctx.font = 'bold 48px system-ui, sans-serif';
  ctx.fillStyle = '#f7ead7';
  ctx.fillText('PILIH PETARUNG', VIEW_W / 2, 90);
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillStyle = '#c9b8a3';
  ctx.fillText(
    mode === '2p' ? 'Pemain 1 memilih dulu, lalu Pemain 2 memilih sisanya.' : 'Pemain 1 memilih — CPU memakai petarung satunya.',
    VIEW_W / 2,
    124,
  );

  const cards = {};
  const defs = [FIGHTER_DEFS.raka, FIGHTER_DEFS.lira];
  defs.forEach((def, i) => {
    const x = 190 + i * 520;
    const y = 160;
    const w = 420;
    const h = 400;
    const rect = { x, y, w, h };
    cards[def.id] = rect;
    const hovered = pointInRect(mouse.x, mouse.y, rect);
    const selected = selectedP1 === def.id;
    roundRect(ctx, x, y, w, h, 16);
    ctx.fillStyle = selected ? 'rgba(255, 179, 71, 0.25)' : hovered ? 'rgba(247, 234, 215, 0.10)' : 'rgba(20, 10, 20, 0.66)';
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffb347' : 'rgba(247, 234, 215, 0.5)';
    ctx.lineWidth = selected ? 4 : 2;
    ctx.stroke();

    // Potret besar petarung.
    drawTitleFighter(ctx, def, x + w / 2, y + 260, i === 0 ? 1 : -1, 0);
    ctx.fillStyle = '#f7ead7';
    ctx.font = 'bold 40px system-ui, sans-serif';
    ctx.fillText(def.name, x + w / 2, y + 320);
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillStyle = def.colors.glow;
    ctx.fillText(def.title, x + w / 2, y + 350);
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillStyle = '#c9b8a3';
    ctx.fillText(def.epithet, x + w / 2, y + 378);
    drawStatBars(ctx, def, x + 40, y + 300 - 250, w - 80);
    if (selected) {
      ctx.font = 'bold 18px system-ui, sans-serif';
      ctx.fillStyle = '#ffb347';
      ctx.fillText('— DIPILIH P1 —', x + w / 2, y + 34);
    }
  });

  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#c9b8a3';
  ctx.fillText('Klik kartu atau tekan ← → lalu Enter · Esc kembali ke judul', VIEW_W / 2, 610);
  ctx.restore();
  return cards;
}

function drawStatBars(ctx, def, x, y, w) {
  const stats = def.id === 'raka'
    ? [['Kecepatan', 0.55], ['Kekuatan', 0.95], ['Jangkauan', 0.7]]
    : [['Kecepatan', 0.95], ['Kekuatan', 0.6], ['Jangkauan', 0.85]];
  ctx.save();
  ctx.textAlign = 'left';
  stats.forEach(([label, value], i) => {
    const by = y + i * 24;
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillStyle = '#c9b8a3';
    ctx.fillText(label, x, by + 4);
    ctx.fillStyle = 'rgba(247, 234, 215, 0.2)';
    ctx.fillRect(x + 90, by - 6, w - 90, 10);
    ctx.fillStyle = def.colors.glow;
    ctx.fillRect(x + 90, by - 6, (w - 90) * value, 10);
  });
  ctx.restore();
}

// ---- layar cara main ----

export function drawHelpScreen(ctx, mouse) {
  ctx.save();
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#1d1233');
  g.addColorStop(1, '#4a2d5e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.fillStyle = '#f7ead7';
  ctx.fillText('CARA MAIN', VIEW_W / 2, 90);

  const rows = [
    ['Gerak', 'P1: A / D', 'P2: ← / →'],
    ['Lompat', 'P1: W', 'P2: ↑'],
    ['Block', 'P1: tahan arah menjauh', 'P2: tahan arah menjauh'],
    ['Jongkok', 'P1: S', 'P2: ↓'],
    ['Jab (cepat, pendek)', 'P1: F', 'P2: ,'],
    ['Tendangan (jauh, sedang)', 'P1: G', 'P2: .'],
    ['Pukulan berat (lambat, besar)', 'P1: H', 'P2: /'],
    ['Jurus spesial (butuh 50 meter)', 'P1: T', 'P2: Shift kanan'],
  ];
  ctx.font = '20px system-ui, sans-serif';
  rows.forEach(([label, p1, p2], i) => {
    const y = 150 + i * 44;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(247, 234, 215, 0.06)' : 'rgba(0, 0, 0, 0)';
    ctx.fillRect(240, y - 28, 800, 40);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f7ead7';
    ctx.fillText(label, 260, y);
    ctx.fillStyle = '#ffb347';
    ctx.fillText(p1, 640, y);
    ctx.fillStyle = '#9be8ff';
    ctx.fillText(p2, 880, y);
  });

  ctx.textAlign = 'center';
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillStyle = '#c9b8a3';
  ctx.fillText('Block hanya mengurangi damage (chip 1) — jangan bertahan terus. Meter terisi saat menyerang dan saat terkena.', VIEW_W / 2, 540);
  ctx.fillText('Menang 2 ronde dari 3. Waktu habis? Yang HP-nya lebih banyak menang ronde itu.', VIEW_W / 2, 568);

  const back = { x: VIEW_W / 2 - 130, y: 600, w: 260, h: 52 };
  drawButton(ctx, back, 'KEMBALI', pointInRect(mouse.x, mouse.y, back));
  ctx.restore();
  return { back };
}

// ---- layar jeda ----

export function drawPauseScreen(ctx, mouse) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 8, 20, 0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.font = 'bold 56px system-ui, sans-serif';
  ctx.fillStyle = '#f7ead7';
  ctx.fillText('JEDA', VIEW_W / 2, 280);
  const resume = { x: VIEW_W / 2 - 160, y: 320, w: 320, h: 56 };
  const quit = { x: VIEW_W / 2 - 160, y: 390, w: 320, h: 56 };
  drawButton(ctx, resume, 'LANJUTKAN', pointInRect(mouse.x, mouse.y, resume));
  drawButton(ctx, quit, 'KE JUDUL', pointInRect(mouse.x, mouse.y, quit));
  ctx.restore();
  return { resume, quit };
}
