# Ember Clash — Duel di Kuil Senja

![Bounty](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)
![Rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Ajahmantocou/ember-clash-20261129/rank.svg)
![Reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Ajahmantocou/ember-clash-20261129/reward.svg)

Entri untuk [Make the best two-player fighting game](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200) di make.fun — game fighting 2 pemain orisinal yang berjalan offline di desktop Chrome dari file statis, dimainkan dengan keyboard dan mouse.

## Cerita

Di puncak Kuil Terapung Senja, dua penempa nasib bertemu: **Raka, Penempa Bara**, yang menempa api menjadi palu, dan **Lira, Penari Embun Beku**, yang membekukan embun menjadi bilah. Best-of-3, 60 detik per ronde — siapa yang membaca lawan lebih baik, dialah yang pulang membawa senja.

## Cara bermain

Dua petarung dalam satu layar, health bar + timer + pip ronde di HUD. Menang 2 ronde dari 3. Block hanya mengurangi damage (chip 1) — jangan bertahan terus. Meter terisi saat menyerang dan saat terkena; di 50 meter, jurus spesial bisa dilepas.

**Jurus (masing-masing punya jangkauan, damage, startup & recovery berbeda):**

- **Jab Bara** — cepat, jangkauan pendek, damage 4. Cocok untuk menusuk celah.
- **Tendangan Senja** — jangkauan menengah, damage 7, knockback sedang.
- **Palu Tempa** — lambat, damage 12, knockback besar, hitstop panjang.
- **Jurus Senja** — proyektil (Bola Bara / Bilah Embun), damage 10, butuh 50 meter.

**Match-up:** Raka lambat tapi pukulannya berat; Lira cepat, lompatan tinggi, damage lebih kecil. Pelajari jarak aman tiap jurus dan hukum lawan yang salah baca.

**Kontrol:**

| Aksi | Pemain 1 | Pemain 2 |
| --- | --- | --- |
| Gerak | A / D | ← / → |
| Lompat | W | ↑ |
| Jongkok | S | ↓ |
| Block | tahan arah menjauh dari lawan | tahan arah menjauh dari lawan |
| Jab | F | , (atau Numpad 1) |
| Tendangan | G | . (atau Numpad 2) |
| Pukulan berat | H | / (atau Numpad 3) |
| Jurus spesial | T | Shift kanan (atau Numpad 0) |

Mouse: klik tombol menu, pilih petarung di layar seleksi, jeda (P), suara (M), rematch (R), kembali ke judul (Esc).

## Cara menjalankan

```sh
node serve.ts
# buka http://localhost:8080
```

Tidak ada build step dan tidak ada network request: `game/index.html` + modul ES di `game/src/` saja. Semua gambar digambar vektor lewat canvas, semua suara disintesis WebAudio, font sistem saja.

## Screenshot

Empat gambar di `screenshots/` adalah render asli dari kode game ini (mode `?shot=` yang deterministik, seed 1 — tiap file sudah dicek ulang byte-identik dengan hasil render yang diverifikasi visual):

1. **Cover** — Raka menendang Lira yang terkena, percikan api, health bar + timer + ronde terlihat.
2. **Range** — Bola Bara meluncur jauh melintasi arena ke arah Lira.
3. **Block** — Lira mem-block Palu Tempa: percikan block biru + teks BLOCK.
4. **KO** — Lira KO terbaring, banner K.O. dan "RAKA WINS".

## Cara kerja game

Mesin tempur berbasis state machine (`game/src/fighters.js`): tiap petarung punya keadaan idle/walk/jump/crouch/block/attack/hitstun/blockstun/ko/win dengan frame startup–aktif–recovery per jurus. `game/src/combat.js` menyelesaikan kotak serang vs kotak badan, block + chip damage, hitstop, knockback, meter, proyektil, dan jalannya ronde. Semua acak memakai generator seeded (`game/src/random.js`), jadi satu seed selalu menghasilkan adegan yang sama — screenshot diambil dari adegan deterministik (`?shot=cover|range|block|ko`) yang membangun dunianya lewat API yang sama dengan pemain.

## Struktur source

| File | Tugas |
| --- | --- |
| `game/index.html`, `game/style.css` | Halaman + tampilan |
| `game/src/config.js` | Konstanta dunia, arena, data jurus & petarung |
| `game/src/random.js` | Pengacak deterministik (seeded) |
| `game/src/input.js` | Keyboard + mouse, edge-trigger per pemain |
| `game/src/fighters.js` | Mesin keadaan petarung + kotak badan/serang |
| `game/src/combat.js` | Penyelesaian hit, block, hitstop, ronde, proyektil |
| `game/src/ai.js` | Lawan CPU untuk mode 1 pemain |
| `game/src/audio.js` | Suara sintetis WebAudio + musik pentatonik |
| `game/src/render.js` | Menggambar stage, petarung, proyektil, partikel |
| `game/src/hud.js` | Health bar, timer, pip ronde, meter, banner |
| `game/src/screens.js` | Layar judul, pilih petarung, cara main, jeda |
| `game/src/shots.js` | Adegan deterministik untuk screenshot |
| `game/src/main.js` | Loop utama + wiring layar |
| `main.ts` | Program penyerahan: menyalin game + screenshot, menulis dossier |
| `vendor/makefun-game.ts` | Pustaka make.fun dari kit (tanpa diubah) |

Lisensi: MIT.
