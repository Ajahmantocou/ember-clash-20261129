// Ember Clash — input.js
// Keyboard + mouse. Membaca tombol mentah menjadi "pad" per pemain dengan
// edge-trigger (pressed hanya benar pada frame tombol pertama kali ditekan),
// supaya jurus keluar tepat saat pemain bermaksud — bukan saat tombol ditahan.
//
// P1: A/D gerak, W lompat, S jongkok/block, F jab, G tendangan, H berat, T spesial.
// P2: panah gerak/lompat/jongkok-block, , jab, . tendangan, / berat, Shift kanan spesial
//     (Numpad1/2/3/0 juga bisa dipakai sebagai alternatif).

const P1_KEYS = {
  left: ['KeyA'],
  right: ['KeyD'],
  up: ['KeyW'],
  down: ['KeyS'],
  jab: ['KeyF'],
  kick: ['KeyG'],
  heavy: ['KeyH'],
  special: ['KeyT'],
};

const P2_KEYS = {
  left: ['ArrowLeft'],
  right: ['ArrowRight'],
  up: ['ArrowUp'],
  down: ['ArrowDown'],
  jab: ['Comma', 'Numpad1'],
  kick: ['Period', 'Numpad2'],
  heavy: ['Slash', 'Numpad3'],
  special: ['ShiftRight', 'Numpad0'],
};

const GAME_KEYS = new Set([
  ...Object.values(P1_KEYS).flat(),
  ...Object.values(P2_KEYS).flat(),
  'Enter',
  'Escape',
  'KeyM',
  'KeyP',
  'KeyR',
  'Digit1',
  'Digit2',
  'Space',
]);

export function createInput(canvas) {
  const down = new Set();
  const pressed = new Set();
  const mouse = { x: 0, y: 0, clicked: false, clickX: 0, clickY: 0 };

  function onKeyDown(event) {
    if (GAME_KEYS.has(event.code)) event.preventDefault();
    if (!event.repeat) {
      down.add(event.code);
      pressed.add(event.code);
    }
  }

  function onKeyUp(event) {
    down.delete(event.code);
  }

  function onMouseMove(event) {
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    mouse.y = ((event.clientY - rect.top) / rect.height) * canvas.height;
  }

  function onMouseDown(event) {
    onMouseMove(event);
    mouse.clicked = true;
    mouse.clickX = mouse.x;
    mouse.clickY = mouse.y;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mousedown', onMouseDown);

  function padFromMap(map) {
    const held = (codes) => codes.some((c) => down.has(c));
    const hit = (codes) => codes.some((c) => pressed.has(c));
    return {
      left: held(map.left),
      right: held(map.right),
      up: held(map.up),
      down: held(map.down),
      jab: hit(map.jab),
      kick: hit(map.kick),
      heavy: hit(map.heavy),
      special: hit(map.special),
      // Block = tahan arah menjauh dari lawan, atau tahan ke bawah.
      blockHeld: held(map.down),
    };
  }

  return {
    mouse,
    readPads() {
      return { p1: padFromMap(P1_KEYS), p2: padFromMap(P2_KEYS) };
    },
    keyPressed(code) {
      return pressed.has(code);
    },
    keyHeld(code) {
      return down.has(code);
    },
    endFrame() {
      pressed.clear();
      mouse.clicked = false;
    },
    destroy() {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      canvas.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('mousedown', onMouseDown);
    },
  };
}
