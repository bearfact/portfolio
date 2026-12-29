"use client";
import { useLayoutEffect, useRef } from "react";
import { SOIL_COLOR, blockButton } from "./block-button";
import { RAINBOW_COLORS } from "./colors";
import {
  DIG,
  FRAME,
  HOP,
  LIFT,
  LIFT_HEIGHTS,
  REACH,
  SPRITE_URL,
  STRIDE,
  WALK,
  clamp01,
  drawGround,
  drawHole,
  drawParticles,
  drawWorker,
  lerp,
  random,
  throwDirt,
  type Particle,
} from "./digger";
import { INTRO_SEEN_KEY } from "./intro-boot";

const ENTER_TIME = 1.1;
const WALK_TIME = 0.85;
const HOP_TIME = 0.6;
const DIG_TIME = 0.85;
const DIG_STROKES = 2;
const LIFT_TIME = 0.5;
const HOLD_TIME = 0.2;
const EXIT_TIME = 1;

const SHARDS_PER_SIDE = 5;
// If the page took this long to become interactive, the CSS failsafe is about
// to show (or has shown) the links, so do not take them away again.
const LATE_START_MS = 4500;

type Phase = "travel" | "dig" | "lift" | "hold" | "exit";
type Box = { left: number; top: number; width: number; bottom: number };

const hasSeenIntro = () => {
  try {
    return sessionStorage.getItem(INTRO_SEEN_KEY) !== null;
  } catch {
    return true; // storage is blocked: never risk replaying on every visit
  }
};

const markSeen = () => {
  try {
    sessionStorage.setItem(INTRO_SEEN_KEY, "1");
  } catch {}
};

/** Starts the intro and returns a function that ends it immediately. */
function playIntro(links: HTMLElement[]): () => void {
  const root = document.documentElement;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  const sprite = new Image();
  const particles: Particle[] = [];
  const colorAt = (i: number) =>
    RAINBOW_COLORS[Math.floor(i) % RAINBOW_COLORS.length];
  const blockColorIndex = (i: number) => Number(links[i].dataset.introColor);
  const rest = document.querySelector<HTMLElement>("[data-intro-rest]");

  let raf = 0;
  let lastTime = 0;
  let done = false;
  let index = 0;
  let phase: Phase = "travel";
  let elapsed = 0;
  let stroke = -1;
  let followScroll = window.scrollY < 10;
  let hasScrolled = false;

  // Re-read every frame so resizing or late fonts cannot misplace anything.
  let width = 0;
  let height = 0;
  let scale = 3;
  let blockSize = 32;
  let boxes: Box[] = [];
  let groundTop = 0; // the page's own ground, under the last row of links
  let restX: number | null = null; // where to stop at the end, if there is room

  const measure = () => {
    width = root.clientWidth;
    height = Math.max(
      root.clientHeight,
      Math.ceil(
        links[0].closest("main")!.getBoundingClientRect().bottom +
          window.scrollY
      )
    );
    scale = width >= 1024 ? 3 : 2;
    blockSize = Math.max(32, width * 0.02); // 2vw, like the cursor blocks
    boxes = links.map((link) => {
      const r = link.getBoundingClientRect();
      return {
        left: r.left + window.scrollX,
        top: r.top + window.scrollY,
        width: r.width,
        bottom: r.bottom + window.scrollY,
      };
    });

    groundTop =
      document.querySelector("[data-ground]")!.getBoundingClientRect().top +
      window.scrollY;
    restX =
      rest && getComputedStyle(rest).display !== "none"
        ? rest.getBoundingClientRect().left + window.scrollX
        : null;

    const dpr = window.devicePixelRatio || 1;
    const w = Math.round(width * dpr);
    const h = Math.round(height * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    }
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx!.imageSmoothingEnabled = false;
  };

  const digX = (i: number) => boxes[i].left + boxes[i].width / 2;
  const standX = (i: number) => digX(i) - REACH * scale;
  const isNewRow = (i: number) =>
    i > 0 && Math.abs(boxes[i].bottom - boxes[i - 1].bottom) > 20;

  const phaseTime = () => {
    switch (phase) {
      case "travel":
        if (index === 0) return ENTER_TIME;
        return isNewRow(index) ? HOP_TIME : WALK_TIME;
      case "dig":
        return DIG_TIME;
      case "lift":
        return LIFT_TIME;
      case "hold":
        return HOLD_TIME;
      case "exit":
        return EXIT_TIME;
    }
  };

  const digUpDirt = () =>
    throwDirt(particles, digX(index), boxes[index].bottom, scale);

  const shatter = () => {
    const box = boxes[index];
    const size = blockSize / SHARDS_PER_SIDE;
    const left = digX(index) - blockSize / 2;
    const top = box.bottom - LIFT_HEIGHTS[2] * scale - blockSize;
    const drag = 4;
    for (let row = 0; row < SHARDS_PER_SIDE; row++) {
      for (let col = 0; col < SHARDS_PER_SIDE; col++) {
        const x = left + col * size;
        const y = top + row * size;
        // Aim each shard at its own patch of the link, roughly.
        const u = (col + Math.random()) / SHARDS_PER_SIDE;
        const v = (row + Math.random()) / SHARDS_PER_SIDE;
        const targetX = box.left + box.width * u;
        const targetY = lerp(box.top, box.bottom - 10 * scale, v);
        particles.push({
          x,
          y,
          vx: (targetX - x) * drag,
          vy: (targetY - y) * drag,
          gravity: 0,
          drag,
          size,
          endSize: size * 1.6,
          color: colorAt(blockColorIndex(index) + random(0, 8)),
          age: 0,
          life: random(0.6, 1),
        });
      }
    }
    links[index].dataset.revealed = "";
    markSeen();
  };

  const scrollToRow = () => {
    if (!followScroll) return;
    const target = boxes[index].bottom + 60 - root.clientHeight;
    if (target > window.scrollY + 1) {
      hasScrolled = true;
      window.scrollTo({ top: target, behavior: "smooth" });
    }
  };

  const advance = () => {
    elapsed = 0;
    switch (phase) {
      case "travel":
        phase = "dig";
        stroke = -1;
        return;
      case "dig":
        phase = "lift";
        digUpDirt();
        return;
      case "lift":
        phase = "hold";
        shatter();
        return;
      case "hold":
        if (index < links.length - 1) {
          index++;
          phase = "travel";
          scrollToRow();
        } else {
          phase = "exit";
          root.dataset.intro = "ending";
          if (followScroll && hasScrolled) {
            window.scrollTo({ top: 0, behavior: "smooth" });
          }
        }
        return;
      case "exit":
        finish();
    }
  };

  const ground = (y: number, alpha: number) => {
    if (Math.abs(y - groundTop) > 4) drawGround(ctx!, width, y, scale, alpha);
  };
  const hole = (i: number, progress: number, alpha: number) =>
    drawHole(ctx!, digX(i), boxes[i].bottom, scale, progress, alpha);
  const worker = (frame: number, x: number, y: number) =>
    drawWorker(ctx!, sprite, frame, x, y, scale);

  const drawBlock = (t: number) => {
    // Bottom edge: buried, then riding the blade up through each lift frame.
    const stops = [-blockSize, ...LIFT_HEIGHTS.map((h) => h * scale)];
    const at = clamp01(t) * (stops.length - 1);
    const from = Math.min(stops.length - 2, Math.floor(at));
    const lift = lerp(stops[from], stops[from + 1], at - from);
    const y = boxes[index].bottom;
    ctx!.save();
    ctx!.beginPath();
    ctx!.rect(0, 0, width, y + 2 * scale); // the rest is still underground
    ctx!.clip();
    ctx!.fillStyle = colorAt(blockColorIndex(index));
    ctx!.fillRect(
      Math.round(digX(index) - blockSize / 2),
      Math.round(y - lift - blockSize),
      blockSize,
      blockSize
    );
    ctx!.restore();
  };

  const draw = (dt: number) => {
    const t = clamp01(elapsed / phaseTime());
    const hopping = phase === "travel" && isNewRow(index);
    const groundY = boxes[index].bottom;
    const groundAlpha =
      phase === "exit"
        ? 1 - t
        : phase === "travel" && (index === 0 || hopping)
          ? clamp01(t * 2)
          : 1;

    ctx!.clearRect(0, 0, width, height);
    ground(groundY, groundAlpha);
    if (hopping) ground(boxes[index - 1].bottom, 1 - clamp01(t * 2));

    for (let i = 0; i < index; i++) {
      const onRow = Math.abs(boxes[i].bottom - groundY) <= 20;
      const leaving =
        hopping && Math.abs(boxes[i].bottom - boxes[index - 1].bottom) <= 20;
      if (onRow) hole(i, 1, groundAlpha);
      else if (leaving) hole(i, 1, 1 - clamp01(t * 2));
    }
    if (phase !== "travel") {
      hole(index, phase === "dig" ? t : 1, groundAlpha);
    }

    if (phase === "travel" || phase === "exit") {
      const start =
        phase === "exit"
          ? standX(index)
          : index === 0
            ? -FRAME * scale
            : standX(index - 1);
      const end =
        phase === "exit" ? (restX ?? width + FRAME * scale) : standX(index);
      const x = lerp(start, end, t);
      if (hopping) {
        // A small jump up, then down onto the next ledge.
        const y =
          lerp(boxes[index - 1].bottom, groundY, t * t) -
          Math.sin(Math.PI * t) * 14 * scale;
        worker(HOP, x, y);
      } else {
        // The legs follow the distance covered, so the feet do not skate.
        const cycles = Math.max(1, Math.round((end - start) / scale / STRIDE));
        const step = Math.floor(t * cycles * WALK.length) % WALK.length;
        worker(WALK[step], x, groundY);
      }
    } else if (phase === "dig") {
      const progress = Math.min(t * DIG_STROKES, DIG_STROKES - 0.001);
      const step = Math.floor((progress % 1) * DIG.length);
      worker(DIG[step], standX(index), groundY);
      if (step >= 3 && stroke < Math.floor(progress)) {
        stroke = Math.floor(progress);
        digUpDirt();
      }
    } else {
      const step =
        phase === "hold"
          ? LIFT.length - 1
          : Math.min(LIFT.length - 1, Math.floor(t * LIFT.length));
      worker(LIFT[step], standX(index), groundY);
      if (phase === "lift") drawBlock(t);
    }

    drawParticles(ctx!, particles, dt);
  };

  const tick = (now: number) => {
    // Clamped, so returning to a background tab resumes instead of jumping.
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    elapsed += dt;
    measure();
    if (elapsed >= phaseTime()) advance();
    if (done) return;
    draw(dt);
    raf = requestAnimationFrame(tick);
  };

  const stopFollowing = () => {
    followScroll = false;
  };
  const onKeyDown = (e: KeyboardEvent) => {
    stopFollowing();
    if (e.key === "Escape") {
      markSeen();
      finish();
    }
  };

  function finish() {
    if (done) return;
    done = true;
    cancelAnimationFrame(raf);
    sprite.onload = sprite.onerror = null;
    canvas.remove();
    window.removeEventListener("wheel", stopFollowing);
    window.removeEventListener("touchstart", stopFollowing);
    window.removeEventListener("keydown", onKeyDown);
    delete root.dataset.intro;
    links.forEach((link) => delete link.dataset.revealed);
  }

  if (!ctx || links.length === 0) {
    finish();
    return finish;
  }

  root.dataset.intro = "playing";
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText =
    "position:absolute;top:0;left:0;z-index:15;pointer-events:none";
  document.body.appendChild(canvas);
  window.addEventListener("wheel", stopFollowing, { passive: true });
  window.addEventListener("touchstart", stopFollowing, { passive: true });
  window.addEventListener("keydown", onKeyDown);

  sprite.onload = () => {
    lastTime = performance.now();
    measure();
    scrollToRow();
    raf = requestAnimationFrame(tick);
  };
  sprite.onerror = finish;
  sprite.src = SPRITE_URL;

  return finish;
}

/**
 * Homepage intro: a worker digs up a block at every [data-intro-link] element,
 * and each block shatters to reveal its link. Renders only the skip button;
 * CSS in globals.css shows it while <html data-intro> is set.
 */
export default function Intro() {
  const stopRef = useRef<(() => void) | null>(null);

  // A layout effect, so arriving from another page does not flash the links.
  useLayoutEffect(() => {
    const root = document.documentElement;
    const startedLate =
      root.dataset.intro === "pending" && performance.now() > LATE_START_MS;
    if (
      startedLate ||
      hasSeenIntro() ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      delete root.dataset.intro;
      return;
    }

    const stop = playIntro(
      Array.from(document.querySelectorAll<HTMLElement>("[data-intro-link]"))
    );
    stopRef.current = stop;
    return stop;
  }, []);

  return (
    <div className="intro-skip">
      <button
        type="button"
        {...blockButton(SOIL_COLOR)}
        onClick={() => {
          markSeen();
          stopRef.current?.();
        }}
      >
        Skip intro
      </button>
    </div>
  );
}
