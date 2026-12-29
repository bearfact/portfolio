// The pixel-art worker and the dirt around it, shared by the homepage intro
// (intro.tsx) and the trivia dig site (dig-site.tsx).

// Sprite sheet layout; see scripts/generate-digger-sprite.py.
export const SPRITE_URL = "/digger-sprite.png";
export const FRAME = 64;
export const GROUND_Y = 58; // ground line within a frame
export const BODY_X = 24; // the worker's feet are centered here
export const BLADE_X = 47; // where the shovel digs and carries
export const IDLE = 0;
export const WALK = [1, 2, 3, 4, 5, 6];
export const DIG = [7, 8, 9, 10, 11];
export const LIFT = [12, 13, 14];
export const LIFT_HEIGHTS = [7, 19, 30]; // top of the blade above ground, per frame
export const HOP = 15;
export const BLINK = 16;
export const CHEER = [17, 18];
export const SHAKE = [19, 20, 21, 20]; // head: right, front, left, front

export const REACH = BLADE_X - BODY_X;
export const STRIDE = 32; // sprite pixels covered by one walk cycle

export const DIRT = ["#8a5a3a", "#6b4430", "#4d3126", "#33211c"];
export const GROUND_DEPTH = 9; // sprite pixels

export type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  drag: number;
  size: number;
  endSize: number;
  color: string;
  age: number;
  life: number;
};

export const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const random = (min: number, max: number) =>
  lerp(min, max, Math.random());

/** Stable per-cell noise, so the ground does not shimmer between frames. */
const noise = (x: number, y: number) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
};

/** One shovelful of dirt, flying up from (x, y). */
export function throwDirt(
  particles: Particle[],
  x: number,
  y: number,
  scale: number
) {
  for (let i = 0; i < 12; i++) {
    particles.push({
      x: x + random(-3, 3) * scale,
      y: y - scale,
      vx: random(-20, 45) * scale,
      vy: random(-95, -45) * scale,
      gravity: 260 * scale,
      drag: 0,
      size: scale * (Math.random() < 0.4 ? 2 : 1),
      endSize: scale,
      color: DIRT[Math.floor(Math.random() * 3)],
      age: 0,
      life: random(0.4, 0.7),
    });
  }
}

export function drawGround(
  ctx: CanvasRenderingContext2D,
  width: number,
  y: number,
  scale: number,
  alpha = 1
) {
  if (alpha <= 0) return;
  const cols = Math.ceil(width / scale);
  for (let row = 0; row < GROUND_DEPTH; row++) {
    const fade = 1 - row / GROUND_DEPTH;
    for (let col = 0; col < cols; col++) {
      const n = noise(col, row);
      if (row > 1 && n > fade + 0.15) continue; // crumbles away downward
      const tone = Math.min(3, Math.floor(row / 3) + (n > 0.6 ? 1 : 0));
      ctx.globalAlpha = alpha * fade;
      ctx.fillStyle = DIRT[tone];
      ctx.fillRect(col * scale, y + row * scale, scale, scale);
    }
  }
  ctx.globalAlpha = 1;
}

export function drawHole(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  progress: number,
  alpha = 1
) {
  const half = Math.round(8 * progress);
  const depth = Math.round(6 * progress);
  if (half < 1 || alpha <= 0) return;
  ctx.globalAlpha = alpha;
  ctx.fillStyle = "#0b0706";
  for (let row = 0; row < depth; row++) {
    const w = Math.max(1, half - Math.floor((row * row) / 6));
    ctx.fillRect(x - w * scale, y + row * scale, w * 2 * scale, scale);
  }
  // Spoil heap on the far side of the hole.
  for (let row = 0; row < Math.round(4 * progress); row++) {
    const w = 9 - row * 2;
    ctx.fillStyle = DIRT[row > 1 ? 0 : 1];
    ctx.fillRect(
      x + (half + 1 + row) * scale,
      y - (row + 1) * scale,
      w * scale,
      scale
    );
  }
  ctx.globalAlpha = 1;
}

export function drawWorker(
  ctx: CanvasRenderingContext2D,
  sprite: HTMLImageElement,
  frame: number,
  x: number,
  groundY: number,
  scale: number
) {
  ctx.drawImage(
    sprite,
    frame * FRAME,
    0,
    FRAME,
    FRAME,
    Math.round(x - BODY_X * scale),
    Math.round(groundY - GROUND_Y * scale),
    FRAME * scale,
    FRAME * scale
  );
}

/** Advances and draws the particles, dropping the ones that have expired. */
export function drawParticles(
  ctx: CanvasRenderingContext2D,
  particles: Particle[],
  dt: number
) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.age += dt;
    if (p.age >= p.life) {
      particles.splice(i, 1);
      continue;
    }
    const slow = Math.exp(-p.drag * dt);
    p.vx *= slow;
    p.vy = p.vy * slow + p.gravity * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    const t = p.age / p.life;
    const size = lerp(p.size, p.endSize, t);
    ctx.globalAlpha = 1 - t * t;
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x, p.y, size, size);
  }
  ctx.globalAlpha = 1;
}
