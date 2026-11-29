// Ember Clash — config.js
// Satu-satunya tempat konstanta dunia, arena, dan data jurus tinggal.
// Semua angka gameplay (jarak, damage, startup, recovery) didefinisikan di sini
// supaya penyeimbangannya bisa dibaca tanpa mengubek-ubek mesin tempur.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 604;
export const STAGE_LEFT = 70;
export const STAGE_RIGHT = 1210;
export const GRAVITY = 0.85;
export const WALK_SPEED = 4.4;
export const JUMP_VEL = -15.5;
export const ROUND_TIME = 60;
export const ROUNDS_TO_WIN = 2;
export const MAX_HP = 100;
export const MAX_METER = 100;
export const SPECIAL_COST = 50;

// Satu jurus = satu baris data: jangkauan (px dari pusat badan), damage,
// frame startup / aktif / recovery, knockback, dan hitstun yang ditimbulkannya.
// Jab cepat-pendek, tendangan menengah, pukulan berat lambat-besar —
// ketiganya sengaja punya profil reach-vs-recovery yang berbeda.
export const MOVES = {
  jab: {
    label: 'Jab Bara',
    range: 92,
    damage: 4,
    startup: 4,
    active: 3,
    recovery: 8,
    knockback: 2.5,
    hitstun: 11,
    blockstun: 7,
    meterGain: 6,
    height: 118,
  },
  kick: {
    label: 'Tendangan Senja',
    range: 132,
    damage: 7,
    startup: 8,
    active: 4,
    recovery: 14,
    knockback: 4.5,
    hitstun: 15,
    blockstun: 10,
    meterGain: 9,
    height: 96,
  },
  heavy: {
    label: 'Palu Tempa',
    range: 118,
    damage: 12,
    startup: 14,
    active: 4,
    recovery: 22,
    knockback: 8,
    hitstun: 22,
    blockstun: 14,
    meterGain: 13,
    height: 118,
  },
  special: {
    label: 'Jurus Senja',
    range: 0,
    damage: 10,
    startup: 12,
    active: 2,
    recovery: 20,
    knockback: 6,
    hitstun: 18,
    blockstun: 12,
    meterGain: 0,
    height: 118,
  },
};

export const PROJECTILE = {
  speed: 9,
  radius: 20,
  damage: 10,
  life: 130,
};

// Dua petarung orisinal. Raka lambat tapi pukulannya berat; Lira cepat,
// lompatannya tinggi, damage-nya lebih kecil — match-up yang bisa dipelajari.
export const FIGHTER_DEFS = {
  raka: {
    id: 'raka',
    name: 'RAKA',
    title: 'Penempa Bara',
    epithet: 'Sang Penempa dari tungku terakhir Kuil Senja.',
    walkSpeed: 4.0,
    jumpVel: -15.0,
    bodyW: 74,
    bodyH: 158,
    colors: {
      skin: '#e8a06a',
      skinShade: '#c47a44',
      cloth: '#c23b1e',
      clothDark: '#7e2410',
      trim: '#ffb347',
      glow: '#ff7a1a',
      hair: '#2b1a12',
      sash: '#ffd166',
    },
    special: {
      kind: 'fireball',
      label: 'Bola Bara',
      color: '#ff7a1a',
      core: '#ffd166',
    },
    intro: 'Api tidak pernah meminta izin.',
  },
  lira: {
    id: 'lira',
    name: 'LIRA',
    title: 'Penari Embun Beku',
    epithet: 'Sang Penari yang membekukan embun jadi bilah.',
    walkSpeed: 5.0,
    jumpVel: -16.5,
    bodyW: 64,
    bodyH: 150,
    colors: {
      skin: '#f2c9a4',
      skinShade: '#d69c72',
      cloth: '#1e7fa8',
      clothDark: '#0f4d68',
      trim: '#9be8ff',
      glow: '#37c8f5',
      hair: '#12303e',
      sash: '#b8f1ff',
    },
    special: {
      kind: 'shard',
      label: 'Bilah Embun',
      color: '#37c8f5',
      core: '#e8fbff',
    },
    intro: 'Dingin yang tenang selalu menang.',
  },
};

export const STAGE = {
  name: 'Kuil Terapung Senja',
  subtitle: 'Puncak batu melayang di atas lautan awan',
  skyTop: '#2b1e4f',
  skyMid: '#7a3b63',
  skyLow: '#e8703f',
  sunColor: '#ffd9a0',
  mountainFar: '#4a2d5e',
  mountainNear: '#33204a',
  stone: '#8d7d6b',
  stoneDark: '#5f5346',
  stoneLight: '#b3a58f',
  pillar: '#a08b74',
  lanternGlow: '#ffb347',
};

// Warna HUD.
export const HUD = {
  hpFull: '#ffd23f',
  hpLow: '#ff5a3c',
  hpBack: '#3a1520',
  hpGhost: '#f4ede2',
  meter: '#37c8f5',
  meterFull: '#ffe066',
  timerBg: '#241428',
  text: '#f7ead7',
  textDim: '#c9b8a3',
};
