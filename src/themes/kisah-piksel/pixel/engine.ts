/**
 * Mesin dunia piksel Kisah Piksel: SATU loop rAF untuk dua kanvas (langit di
 * Backdrop & jalur tokoh di Ambient). Kamera horizontal mengikuti progres
 * gulir (0–1 → 0–WORLD px dunia) dengan gerak lembam; tokoh berjalan sejauh
 * kamera bergerak. Tombol A / ketuk jalur → lompat; hati yang tersentuh saat
 * melompat terkumpul. Gambar ulang tiap frame hanya saat ada gerakan; saat diam
 * cukup ±8 fps (napas tokoh, awan, bintang). Berhenti saat tab disembunyikan.
 */

/** Panjang perjalanan kamera (px dunia). */
export const WORLD = 1500;
/** Tinggi jalur tokoh (baris piksel) & garis tanah. */
export const STRIP_ROWS = 48;
export const GROUND_Y = 38;
/** Posisi tokoh di layar (fraksi lebar jalur). */
export const CHAR_AT = 0.3;
const JUMP_MS = 560;
export const JUMP_PX = 17;

export const LANDMARKS = {
  house: 26,
  sign: 236,
  hall: 470,
  frame: 770,
  chest: 1040,
  castle: WORLD + 70,
} as const;

export const HEARTS: readonly number[] = Array.from(
  { length: Math.floor((WORLD - 60) / 72) },
  (_, i) => 128 + i * 72,
);

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  /** "strip" = di jalur tokoh, "sky" = kembang api di langit. */
  layer: "strip" | "sky";
}

export interface GameState {
  camX: number;
  opened: boolean;
  walk: number;
  jumpAt: number;
  jumpY: number;
  score: number;
  collected: Set<number>;
  particles: Particle[];
  /** Waktu (ms) frame terakhir. */
  now: number;
  /** Ada gerakan (kamera / lompat / partikel) di frame ini. */
  active: boolean;
  reduce: boolean;
  lite: boolean;
  /** Lebar jalur (px dunia), diisi kanvas jalur. */
  stripW: number;
  lastFirework: number;
}

type Drawer = { draw: (s: GameState) => void; last: number };

export const state: GameState = {
  camX: 0,
  opened: false,
  walk: 0,
  jumpAt: -1,
  jumpY: 0,
  score: 0,
  collected: new Set(),
  particles: [],
  now: 0,
  active: true,
  reduce: false,
  lite: false,
  stripW: 140,
  lastFirework: 0,
};

const drawers = new Set<Drawer>();
const scoreListeners = new Set<(score: number, atEnd: boolean) => void>();
let raf = 0;
let lastT = 0;
let atEnd = false;

function scrollTarget() {
  if (!state.opened) return 0;
  const max = document.documentElement.scrollHeight - innerHeight;
  const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
  return p * WORLD;
}

export function jump() {
  if (state.reduce || state.jumpAt >= 0) return;
  state.jumpAt = state.now || performance.now();
  start();
}

function emitScore() {
  for (const fn of scoreListeners) fn(state.score, atEnd);
}

function burst(
  x: number,
  y: number,
  colors: readonly string[],
  n: number,
  layer: Particle["layer"],
) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const sp = layer === "sky" ? 0.035 + Math.random() * 0.02 : 0.03;
    state.particles.push({
      x,
      y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      life: layer === "sky" ? 1100 : 450,
      color: colors[i % colors.length],
      layer,
    });
  }
}

let fireworkColors: readonly string[] = ["#fff"];
export function setFireworkColors(c: readonly string[]) {
  fireworkColors = c;
}

function tick(t: number) {
  raf = 0;
  if (document.hidden) return;
  const dt = lastT ? Math.min(64, t - lastT) : 16;
  lastT = t;
  state.now = t;

  const target = scrollTarget();
  const prev = state.camX;
  state.camX = state.reduce
    ? target
    : state.camX + (target - state.camX) * (1 - Math.exp(-dt / 150));
  if (Math.abs(target - state.camX) < 0.05) state.camX = target;
  const moved = Math.abs(state.camX - prev);
  state.walk += moved;

  // lompat
  if (state.jumpAt >= 0) {
    const k = (t - state.jumpAt) / JUMP_MS;
    if (k >= 1) {
      state.jumpAt = -1;
      state.jumpY = 0;
    } else state.jumpY = Math.sin(Math.PI * k) * JUMP_PX;
  }

  // kumpulkan hati
  const charX = state.camX + state.stripW * CHAR_AT;
  if (state.jumpY > 8) {
    HEARTS.forEach((hx, i) => {
      if (state.collected.has(i) || Math.abs(hx + 3 - charX) > 9) return;
      state.collected.add(i);
      state.score++;
      burst(hx + 3 - state.camX, GROUND_Y - 27, ["#ffffff", "#ffd447", "#ff6f91"], 10, "strip");
      emitScore();
    });
  }

  // akhir dunia: kembang api di langit
  const end = state.opened && state.camX > WORLD - 60;
  if (end !== atEnd) {
    atEnd = end;
    emitScore();
  }
  if (end && !state.reduce && t - state.lastFirework > (state.lite ? 1600 : 900)) {
    state.lastFirework = t;
    burst(
      0.2 + Math.random() * 0.6,
      0.5 + Math.random() * 0.3,
      fireworkColors,
      state.lite ? 10 : 18,
      "sky",
    );
  }

  // partikel
  if (state.particles.length) {
    for (const p of state.particles) {
      p.x += p.vx * dt * (p.layer === "sky" ? 0.0025 : 1);
      p.y += p.vy * dt * (p.layer === "sky" ? 0.0025 : 1);
      p.vy += (p.layer === "sky" ? 0.00003 : 0.00012) * dt;
      p.life -= dt;
    }
    state.particles = state.particles.filter((p) => p.life > 0);
  }

  state.active = moved > 0.01 || state.jumpAt >= 0 || state.particles.length > 0;
  // mode ringan: gerakan maksimal ±30 fps; diam ±8 fps
  const interval = state.active ? (state.lite ? 32 : 0) : 120;
  for (const d of drawers) {
    if (t - d.last >= interval) {
      d.last = t;
      d.draw(state);
    }
  }
  start();
}

export function start() {
  if (!raf && drawers.size) raf = requestAnimationFrame(tick);
}

export function addDrawer(draw: (s: GameState) => void) {
  const d: Drawer = { draw, last: 0 };
  drawers.add(d);
  start();
  return () => {
    drawers.delete(d);
    if (!drawers.size && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };
}

export function onScore(fn: (score: number, atEnd: boolean) => void) {
  scoreListeners.add(fn);
  return () => {
    scoreListeners.delete(fn);
  };
}

/** Dipanggil komponen saat mount (sekali per halaman). */
export function resetGame(opts: { reduce: boolean; lite: boolean }) {
  state.camX = 0;
  state.walk = 0;
  state.jumpAt = -1;
  state.jumpY = 0;
  state.score = 0;
  state.collected = new Set();
  state.particles = [];
  state.reduce = opts.reduce;
  state.lite = opts.lite;
  atEnd = false;
}

export function setOpened(opened: boolean) {
  const was = state.opened;
  state.opened = opened;
  if (opened && !was) {
    // lompat gembira saat undangan dibuka
    state.jumpAt = -1;
    setTimeout(jump, 350);
  }
  start();
}

if (typeof window !== "undefined") {
  addEventListener("scroll", () => start(), { passive: true });
  document.addEventListener("visibilitychange", () => {
    lastT = 0;
    start();
  });
}
