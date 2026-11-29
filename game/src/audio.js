// Ember Clash — audio.js
// Semua suara disintesis dengan WebAudio — tanpa file audio eksternal.
// Pukulan = noise burst + sine drop, block = klik metalik, lompat = sweep naik,
// spesial = sweep turun + shimmer, KO = dentum rendah. Musik latar berupa
// petikan pentatonik pelan yang dijadwalkan, bukan rekaman.

export function createAudio() {
  let ctx = null;
  let master = null;
  let musicTimer = null;
  let muted = false;
  let musicOn = false;

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return true;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.5;
      master.connect(ctx.destination);
      return true;
    } catch {
      return false;
    }
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (!ctx || muted) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function noise(dur, vol, filterFreq) {
    if (!ctx || muted) return;
    const t = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(t);
  }

  // Tangga pentatonik senja untuk musik latar (A minor pentatonic).
  const SCALE = [220, 261.63, 293.66, 329.63, 392, 440, 523.25];

  function startMusic() {
    if (!ctx || musicOn || muted) return;
    musicOn = true;
    let step = 0;
    const pattern = [0, 2, 4, 3, 5, 4, 2, 1];
    musicTimer = window.setInterval(() => {
      if (muted || !ctx) return;
      const note = SCALE[pattern[step % pattern.length]];
      tone(note, 0.9, 'sine', 0.05);
      if (step % 4 === 0) tone(note / 2, 1.4, 'triangle', 0.04);
      step++;
    }, 420);
  }

  function stopMusic() {
    if (musicTimer !== null) {
      window.clearInterval(musicTimer);
      musicTimer = null;
    }
    musicOn = false;
  }

  return {
    unlock() {
      if (ensure()) startMusic();
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      if (muted) stopMusic();
      else if (ctx) startMusic();
      return muted;
    },
    isMuted() {
      return muted;
    },
    playHit(damage) {
      if (!ensure()) return;
      noise(0.09, damage >= 12 ? 0.5 : 0.35, damage >= 12 ? 900 : 1400);
      tone(damage >= 12 ? 160 : 220, 0.12, 'sine', 0.4, 60);
    },
    playBlock() {
      if (!ensure()) return;
      tone(1240, 0.06, 'square', 0.12, 900);
      noise(0.05, 0.15, 3200);
    },
    playJump() {
      if (!ensure()) return;
      tone(280, 0.14, 'sine', 0.12, 620);
    },
    playLand() {
      if (!ensure()) return;
      noise(0.06, 0.12, 500);
    },
    playSpecial() {
      if (!ensure()) return;
      tone(880, 0.3, 'sawtooth', 0.14, 140);
      noise(0.22, 0.18, 2400);
    },
    playRound() {
      if (!ensure()) return;
      tone(523.25, 0.12, 'triangle', 0.2);
      window.setTimeout(() => tone(659.25, 0.18, 'triangle', 0.2), 110);
    },
    playKO() {
      if (!ensure()) return;
      tone(98, 0.7, 'sine', 0.5, 38);
      noise(0.4, 0.3, 420);
      tone(196, 0.4, 'triangle', 0.2, 49);
    },
    playSelect() {
      if (!ensure()) return;
      tone(660, 0.08, 'triangle', 0.18);
      window.setTimeout(() => tone(880, 0.1, 'triangle', 0.18), 70);
    },
  };
}
