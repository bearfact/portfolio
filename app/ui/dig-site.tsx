"use client";
import { useEffect, useRef } from "react";
import clsx from "clsx";
import { RAINBOW_COLORS, seriesColor } from "./colors";
import {
  BLINK,
  CHEER,
  DIG,
  FRAME,
  HOP,
  IDLE,
  LIFT,
  LIFT_HEIGHTS,
  REACH,
  SHAKE,
  SPRITE_URL,
  STRIDE,
  WALK,
  clamp01,
  drawHole,
  drawParticles,
  drawWorker,
  lerp,
  random,
  throwDirt,
  type Particle,
} from "./digger";

const SCALE = 2; // screen pixels per sprite pixel
const GROUND = 136; // y of the ground line; the page's layout relies on it
const HEIGHT = 158; // the last 22px overlap the page's soil

const EDGE_LEFT = 94; // room for the worker to stand left of the first spot
const EDGE_RIGHT = 48; // room for the last +1's glow and dirt heap
const LAUNCH_OFFSET = 100; // from the center to the hole beside the button

const WALK_SPEED = 170; // pixels per second
const HOP_TIME = 0.45;
const DIG_TIME = 0.75;
const DIG_STROKES = 2;
const LIFT_TIME = 0.4;
const CHEER_TIME = 0.8;
const SHAKE_TIME = 1.4;
const FALL_TIME = 0.25;

const ROCK = [
  "..###...",
  ".#oo###.",
  "#oo#####",
  "########",
  ".######.",
];

const PLUS_ONE = [
  "..........##",
  ".........###",
  "..##....####",
  "..##......##",
  "######....##",
  "######....##",
  "..##......##",
  "..##......##",
  "..........##",
  "..........##",
];

export type DigSiteState = {
  mode: "idle" | "loading" | "error" | "playing" | "finished";
  results: boolean[]; // one per answered question
  index: number; // question on screen
  total: number;
  streakLength: number; // correct answers in a row that earn a celebration
};

type Phase = "stand" | "walk" | "hop" | "dig" | "lift" | "cheer" | "shake";

/**
 * Animates the dig site on a canvas. update() only says where the game is; the
 * worker catches up on its own, hurrying when the player gets ahead.
 */
function createDigSite(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  const sprite = new Image();
  const particles: Particle[] = [];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let state: DigSiteState | null = null;
  let raf = 0;
  let lastTime = 0;
  let clock = 0;
  let width = 0;

  let phase: Phase = "stand";
  let elapsed = 0;
  let duration = Infinity;
  let settled = 0; // results already dug up
  let spot = -1; // where the worker stands; -1 is off to the left
  let walkFrom = -1;
  let stroke = -1;
  let celebrating = false;

  const launching = () => state!.mode !== "playing" && state!.mode !== "finished";
  const spacing = () =>
    (width - EDGE_LEFT - EDGE_RIGHT) / Math.max(1, state!.total - 1);
  // Holes and finds shrink to fit narrow screens; the worker does not.
  const siteScale = () => (spacing() >= 50 ? 2 : 1);
  const digX = (i: number) =>
    launching()
      ? Math.round(width / 2 - LAUNCH_OFFSET)
      : Math.round(EDGE_LEFT + i * spacing());
  const standX = (i: number) =>
    !launching() && i < 0 ? -FRAME * SCALE : digX(i) - REACH * SCALE;
  const plusOneColor = (i: number) => seriesColor(i, state!.total);

  const start = (next: Phase, time = Infinity) => {
    phase = next;
    elapsed = 0;
    duration = time;
    stroke = -1;
  };

  const walkTo = (i: number) => {
    walkFrom = spot;
    spot = i;
    start("walk", Math.max(0.3, (standX(i) - standX(walkFrom)) / WALK_SPEED));
  };

  const streakAt = (count: number) => {
    let n = 0;
    while (n < count && state!.results[count - 1 - n]) n++;
    return n;
  };

  const celebrate = () => {
    for (let i = 0; i < 40; i++) {
      particles.push({
        x: digX(spot),
        y: GROUND - LIFT_HEIGHTS[2] * SCALE,
        vx: random(-130, 130),
        vy: random(-190, -20),
        gravity: 260,
        drag: 1,
        size: random(3, 7),
        endSize: 2,
        color: RAINBOW_COLORS[Math.floor(random(0, RAINBOW_COLORS.length))],
        age: 0,
        life: random(0.6, 1.1),
      });
    }
  };

  /** Picks what to do next, once the current action has run its course. */
  const decide = () => {
    const { mode, results, index, streakLength } = state!;
    if (mode === "loading") {
      start("dig", DIG_TIME);
    } else if (mode === "error") {
      start("shake");
    } else if (mode === "idle") {
      start("stand");
    } else if (settled < results.length) {
      if (spot !== settled) walkTo(settled);
      else if (phase === "dig") start("lift", LIFT_TIME);
      else if (phase === "lift") {
        const correct = results[settled];
        settled++;
        celebrating = correct && streakAt(settled) >= streakLength;
        if (celebrating) celebrate();
        if (correct) start("cheer", CHEER_TIME);
        else start("shake", SHAKE_TIME);
      } else start("dig", DIG_TIME);
    } else if (spot !== index) {
      walkTo(index);
    } else {
      start("stand");
    }
  };

  const measure = () => {
    const dpr = window.devicePixelRatio || 1;
    width = canvas.clientWidth;
    const w = Math.round(width * dpr);
    const h = Math.round(HEIGHT * dpr);
    if (canvas.width === w && canvas.height === h) return;
    canvas.width = w;
    canvas.height = h;
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx!.imageSmoothingEnabled = false;
  };

  /** An X on the ground over a spot that has not been dug yet. */
  const drawMark = (i: number) => {
    const s = siteScale();
    ctx!.fillStyle = i === state!.index ? "#fde68a" : "#a3744f";
    for (let k = -2; k <= 2; k++) {
      ctx!.fillRect(digX(i) + k * s, GROUND + (k + 3) * s, s, s);
      ctx!.fillRect(digX(i) + k * s, GROUND + (3 - k) * s, s, s);
    }
  };

  const drawPlusOne = (i: number, bottom: number) => {
    const s = siteScale();
    const left = digX(i) - (PLUS_ONE[0].length / 2) * s;
    const top = bottom - PLUS_ONE.length * s;
    ctx!.save();
    ctx!.shadowColor = ctx!.fillStyle = plusOneColor(i);
    ctx!.shadowBlur = 8 * s;
    // One path, so the glow surrounds the whole shape and not each pixel.
    ctx!.beginPath();
    PLUS_ONE.forEach((row, j) => {
      for (let k = 0; k < row.length; k++) {
        if (row[k] === "#") ctx!.rect(left + k * s, top + j * s, s, s);
      }
    });
    ctx!.fill();
    ctx!.restore();
  };

  const drawRock = (x: number, bottom: number) => {
    const s = siteScale();
    ROCK.forEach((row, j) => {
      for (let k = 0; k < row.length; k++) {
        if (row[k] === ".") continue;
        ctx!.fillStyle =
          row[k] === "o" ? "#9ca3af" : j > 2 ? "#4b5563" : "#6b7280";
        ctx!.fillRect(
          Math.round(x) + (k - row.length / 2) * s,
          Math.round(bottom) - (ROCK.length - j) * s,
          s,
          s
        );
      }
    });
  };

  /** What came out of spot i: a floating +1, or a rock on the heap. */
  const drawFind = (i: number) => {
    const s = siteScale();
    const top = GROUND - LIFT_HEIGHTS[2] * SCALE;
    const fresh =
      i === settled - 1 && (phase === "cheer" || phase === "shake");
    const fall = fresh ? clamp01(elapsed / FALL_TIME) ** 2 : 1;
    if (state!.results[i]) {
      const bob = reducedMotion.matches ? 0 : Math.sin(clock * 2 + i) * s;
      drawPlusOne(i, lerp(top, GROUND - 3 * s + bob, fall));
    } else {
      drawRock(
        lerp(digX(i), digX(i) + 14 * s, fall),
        lerp(top, GROUND - 3 * s, fall)
      );
    }
  };

  /** The find on its way up: buried, then riding the blade. */
  const drawLift = (t: number) => {
    const stops = [-PLUS_ONE.length * siteScale(), ...LIFT_HEIGHTS.map((h) => h * SCALE)];
    const at = t * (stops.length - 1);
    const from = Math.min(stops.length - 2, Math.floor(at));
    const bottom = GROUND - lerp(stops[from], stops[from + 1], at - from);
    ctx!.save();
    ctx!.beginPath();
    ctx!.rect(0, 0, width, GROUND + 2 * SCALE);
    ctx!.clip();
    if (state!.results[settled]) drawPlusOne(settled, bottom);
    else drawRock(digX(settled), bottom);
    ctx!.restore();
  };

  const drawDigger = (t: number) => {
    let frame = clock % 3.4 < 0.14 ? BLINK : IDLE;
    let x = standX(spot);
    let y = GROUND;
    if (phase === "walk") {
      const from = standX(walkFrom);
      const cycles = Math.max(1, Math.round((x - from) / SCALE / STRIDE));
      frame = WALK[Math.floor(t * cycles * WALK.length) % WALK.length];
      x = lerp(from, x, t);
    } else if (phase === "hop") {
      frame = HOP;
      y -= Math.sin(Math.PI * t) * 20;
    } else if (phase === "dig") {
      const progress = Math.min(t * DIG_STROKES, DIG_STROKES - 0.001);
      const step = Math.floor((progress % 1) * DIG.length);
      frame = DIG[step];
      if (step >= 3 && stroke < Math.floor(progress)) {
        stroke = Math.floor(progress);
        throwDirt(particles, digX(spot), GROUND, SCALE);
      }
    } else if (phase === "lift") {
      frame = LIFT[Math.min(LIFT.length - 1, Math.floor(t * LIFT.length))];
    } else if (phase === "cheer") {
      frame = CHEER[Math.floor(elapsed / 0.13) % CHEER.length];
      if (celebrating) y -= Math.abs(Math.sin(2 * Math.PI * t)) * 18;
    } else if (phase === "shake") {
      // Two shakes, then a pause before any more.
      const step = Math.floor((elapsed % 2.6) / 0.15);
      frame = SHAKE[step < 2 * SHAKE.length ? step % SHAKE.length : 0];
    }
    drawWorker(ctx!, sprite, frame, x, y, SCALE);
  };

  const draw = (dt: number) => {
    const { mode, total } = state!;
    const t = duration === Infinity ? 0 : clamp01(elapsed / duration);
    ctx!.clearRect(0, 0, width, HEIGHT);

    if (launching()) {
      if (mode === "error") drawHole(ctx!, digX(0), GROUND, SCALE, 1);
      if (mode === "loading" && phase === "dig") {
        drawHole(ctx!, digX(0), GROUND, SCALE, clamp01(0.4 + t * 0.6));
      }
    } else {
      for (let i = 0; i < total; i++) {
        const digging = i === settled && i === spot;
        if (i < settled || (digging && phase === "lift")) {
          drawHole(ctx!, digX(i), GROUND, siteScale(), 1);
        } else if (digging && phase === "dig") {
          drawHole(ctx!, digX(i), GROUND, siteScale(), t);
        } else {
          drawMark(i);
        }
      }
    }

    if (sprite.naturalWidth > 0) drawDigger(t);
    if (!launching()) {
      for (let i = 0; i < settled; i++) drawFind(i);
      if (phase === "lift") drawLift(t);
    }
    drawParticles(ctx!, particles, dt);
  };

  /** Jumps straight to the current state, for reduced motion. */
  const drawStill = () => {
    if (!state) return;
    measure();
    settled = state.results.length;
    spot = launching() ? 0 : state.index;
    clock = 1; // eyes open
    particles.length = 0;
    start("stand");
    draw(0);
  };

  const tick = (now: number) => {
    // Clamped, so returning to a background tab resumes instead of jumping.
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    raf = requestAnimationFrame(tick);
    if (!state) return;
    const behind = launching() ? 0 : Math.max(0, state.index - settled);
    clock += dt;
    elapsed += dt * (1 + behind * 1.5);
    measure();
    if (elapsed >= duration) decide();
    draw(dt);
  };

  const run = () => {
    cancelAnimationFrame(raf);
    if (reducedMotion.matches) {
      drawStill();
    } else {
      lastTime = performance.now();
      raf = requestAnimationFrame(tick);
    }
  };

  const update = (next: DigSiteState) => {
    const previous = state;
    state = next;
    if (!ctx) return;
    measure();
    if (reducedMotion.matches) {
      drawStill();
      return;
    }
    if (next.mode !== previous?.mode) {
      if (launching()) {
        settled = 0;
        spot = 0;
        if (next.mode === "loading") start("hop", HOP_TIME);
        else decide();
        return;
      }
      if (next.mode === "playing") {
        settled = 0;
        spot = -1;
        particles.length = 0;
        decide();
        return;
      }
    }
    // Digging finishes on its own; anything idler gives way to new work.
    if (phase === "stand" || phase === "cheer" || phase === "shake") {
      if (settled < next.results.length || spot !== next.index) decide();
    }
  };

  const resize = new ResizeObserver(() => {
    if (reducedMotion.matches) drawStill();
  });

  if (ctx) {
    sprite.onload = () => {
      if (reducedMotion.matches) drawStill();
    };
    sprite.src = SPRITE_URL;
    resize.observe(canvas);
    reducedMotion.addEventListener("change", run);
    run();
  }

  const destroy = () => {
    cancelAnimationFrame(raf);
    sprite.onload = null;
    resize.disconnect();
    reducedMotion.removeEventListener("change", run);
  };

  return { update, destroy };
}

/**
 * The trivia game's progress and score: one dig spot per question. A correct
 * answer digs up a glowing +1, a wrong one a rock. The soil belongs to the
 * page, which must start it 22px above the bottom of this canvas.
 */
export default function DigSite({
  mode,
  results,
  index,
  total,
  streakLength,
  className,
}: DigSiteState & { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const siteRef = useRef<ReturnType<typeof createDigSite> | null>(null);

  useEffect(() => {
    const site = createDigSite(canvasRef.current!);
    siteRef.current = site;
    return site.destroy;
  }, []);

  useEffect(() => {
    siteRef.current?.update({ mode, results, index, total, streakLength });
  }, [mode, results, index, total, streakLength]);

  const correct = results.filter(Boolean).length;
  const scored = mode === "playing" || mode === "finished";

  return (
    <div className={clsx("pointer-events-none -mx-6", className)}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="block w-full"
        style={{ height: HEIGHT }}
      />
      {scored && (
        <p className="sr-only" aria-live="polite">
          {correct} correct, {results.length - correct} incorrect, out of{" "}
          {total}
        </p>
      )}
    </div>
  );
}
