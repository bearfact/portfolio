"use client";
import { useEffect, useRef } from "react";
import { RAINBOW_COLORS } from "./colors";
import {
  BLINK,
  BODY_X,
  DIG,
  FRAME,
  IDLE,
  REACH,
  SPRITE_URL,
  STRIDE,
  WALK,
  drawParticles,
  drawWorker,
  random,
  throwDirt,
  type Particle,
} from "./digger";
import styles from "./dig.module.css";

const CANVAS_W = 320;
const CANVAS_H = 330;
const CANVAS_GROUND = 300; // y of the worker's feet within the canvas
const FEET_X = 130; // x of the worker's feet within the canvas
const SHAFT_FEET_X = 54; // x of the worker's feet within the shaft
const WIDE = "(min-width: 1024px)"; // where digColumn leaves room for the shaft

const WALK_SPEED = 190; // pixels per second
const STROKE_TIME = 0.5;
const CELL = 48; // the squares that light up under the cursor
const CELL_COUNT = 24;

/** Runs the worker, the shaft and the cursor squares until stopped. */
function startDigging(
  site: HTMLElement,
  shaft: HTMLElement,
  canvas: HTMLCanvasElement,
  cells: HTMLElement
): () => void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  const wide = window.matchMedia(WIDE);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const title = document.querySelector<HTMLElement>("[data-block-title]");
  const sprite = new Image();
  const particles: Particle[] = [];

  let raf = 0;
  let lastTime = 0;
  let clock = 0;
  let depth = 0; // the shaft only ever gets deeper
  let stroke = 0; // progress through the current swing, 0 to 1
  let digging = false;
  let thrown = false;
  let walkFrom = 0; // where the entrance walk starts, left of the shaft
  let walked = 0;
  let sections: { top: number; found: boolean }[] = [];

  /** How deep the worker should be for the current scroll position. */
  const targetDepth = () => {
    const root = document.documentElement;
    const range = Math.max(1, root.scrollHeight - root.clientHeight);
    const progress = Math.min(1, Math.max(0, window.scrollY / range));
    const line = root.clientHeight * (0.6 + 0.3 * progress);
    const rect = site.getBoundingClientRect();
    return Math.max(0, Math.min(rect.height - 48, line - rect.top));
  };

  const scale = () => (wide.matches ? 3 : 2);

  const layout = () => {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = CANVAS_W * dpr;
    canvas.height = CANVAS_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
    const top = site.getBoundingClientRect().top;
    sections = Array.from(site.querySelectorAll("section")).map((el) => {
      const y = el.getBoundingClientRect().top - top;
      return { top: y, found: depth > y };
    });
  };

  const place = () => {
    let x: number;
    let y = depth;
    if (wide.matches) {
      x = shaft.offsetLeft + SHAFT_FEET_X;
      shaft.style.height = depth > 0 ? `${depth + 21}px` : "0";
    } else {
      // No room for a shaft: the worker stands on top of the title instead.
      shaft.style.height = "0";
      const ground = site.getBoundingClientRect();
      const top = title?.getBoundingClientRect() ?? ground;
      x = top.right - ground.left - 84;
      y = top.top - ground.top;
    }
    canvas.style.transform = `translate(${x - FEET_X}px, ${y - CANVAS_GROUND}px)`;
  };

  /** A burst of blocks when the shaft breaks into a new layer. */
  const strike = () => {
    for (let i = 0; i < 26; i++) {
      particles.push({
        x: FEET_X + REACH * 3,
        y: CANVAS_GROUND - 6,
        vx: random(-150, 110),
        vy: random(-420, -180),
        gravity: 620,
        drag: 0.6,
        size: random(6, 14),
        endSize: 5,
        color: RAINBOW_COLORS[Math.floor(random(0, RAINBOW_COLORS.length))],
        age: 0,
        life: random(0.8, 1.3),
      });
    }
  };

  const draw = (dt: number) => {
    const s = scale();
    let frame = clock % 3.4 < 0.14 ? BLINK : IDLE;
    let x = FEET_X;
    if (walked < walkFrom) {
      frame = WALK[Math.floor((walked / s / STRIDE) * WALK.length) % WALK.length];
      x -= walkFrom - walked;
    } else if (digging) {
      frame = DIG[Math.min(DIG.length - 1, Math.floor(stroke * DIG.length))];
    }
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    if (sprite.naturalWidth > 0) {
      drawWorker(ctx, sprite, frame, x, CANVAS_GROUND, s);
    }
    drawParticles(ctx, particles, dt);
  };

  const tick = (now: number) => {
    // Clamped, so returning to a background tab resumes instead of jumping.
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    raf = requestAnimationFrame(tick);
    clock += dt;

    if (walked < walkFrom) {
      walked = Math.min(walkFrom, walked + WALK_SPEED * dt);
    } else if (wide.matches) {
      const gap = targetDepth() - depth;
      if (gap > 2) digging = true;
      if (digging) {
        // Hurries when the reader gets far ahead.
        if (gap > 0) depth += Math.min(gap, (90 + gap * 3.5) * dt);
        stroke += dt / STROKE_TIME;
        if (!thrown && stroke >= 0.6) {
          thrown = true;
          throwDirt(particles, FEET_X + REACH * 3, CANVAS_GROUND, 3);
        }
        if (stroke >= 1) {
          stroke = 0;
          thrown = false;
          digging = gap > 2;
        }
        for (const section of sections) {
          if (!section.found && depth > section.top + 24) {
            section.found = true;
            strike();
          }
        }
      }
    }
    place();
    draw(dt);
  };

  const run = () => {
    cancelAnimationFrame(raf);
    layout();
    if (reduced.matches) {
      // A finished shaft down to the current view, and nothing that moves.
      walked = walkFrom;
      digging = false;
      particles.length = 0;
      clock = 1; // eyes open
      if (wide.matches) depth = Math.max(depth, targetDepth());
      place();
      draw(0);
    } else {
      lastTime = performance.now();
      raf = requestAnimationFrame(tick);
    }
  };

  // Squares light up under the cursor, like the ones on the homepage.
  let nextCell = 0;
  let nextColor = 0;
  let lastCell = "";
  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || reduced.matches) return;
    if ((e.target as Element).closest("article, a")) return;
    const rect = site.getBoundingClientRect();
    const col = Math.floor((e.clientX - rect.left) / CELL);
    const row = Math.floor((e.clientY - rect.top) / CELL);
    if (row < 0 || lastCell === `${col},${row}`) return;
    lastCell = `${col},${row}`;
    const cell = cells.children[nextCell] as HTMLElement;
    nextCell = (nextCell + 1) % CELL_COUNT;
    nextColor = (nextColor + 3) % RAINBOW_COLORS.length;
    cell.style.left = `${col * CELL}px`;
    cell.style.top = `${row * CELL}px`;
    cell.style.backgroundColor = RAINBOW_COLORS[nextColor];
    cell.animate([{ opacity: 0.95 }, { opacity: 0 }], {
      duration: 900,
      easing: "ease-in",
    });
  };

  if (window.scrollY > 10) {
    depth = targetDepth(); // arrived partway down: already dug this far
  } else if (wide.matches) {
    walkFrom = FEET_X - (FRAME - BODY_X); // stays inside the canvas
  }

  const resize = new ResizeObserver(run);
  resize.observe(site); // also makes the first call to run()
  sprite.onload = () => reduced.matches && run();
  sprite.src = SPRITE_URL;
  reduced.addEventListener("change", run);
  wide.addEventListener("change", run);
  site.addEventListener("pointermove", onPointerMove);

  return () => {
    cancelAnimationFrame(raf);
    sprite.onload = null;
    resize.disconnect();
    reduced.removeEventListener("change", run);
    wide.removeEventListener("change", run);
    site.removeEventListener("pointermove", onPointerMove);
  };
}

/**
 * The worker on /projects, digging a shaft beside the projects as the reader
 * scrolls. Must be a child of the element that starts at ground level.
 */
export default function DigShaft() {
  const rootRef = useRef<HTMLDivElement>(null);
  const shaftRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cellsRef = useRef<HTMLDivElement>(null);

  useEffect(
    () =>
      startDigging(
        rootRef.current!.parentElement!,
        shaftRef.current!,
        canvasRef.current!,
        cellsRef.current!
      ),
    []
  );

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
    >
      <div ref={cellsRef}>
        {Array.from({ length: CELL_COUNT }, (_, i) => (
          <div
            key={i}
            className="absolute opacity-0"
            style={{ width: CELL, height: CELL }}
          />
        ))}
      </div>
      <div
        ref={shaftRef}
        className={styles.shaft}
        style={{ left: "max(24px, calc(50% - 616px))" }}
      />
      <canvas
        ref={canvasRef}
        className="absolute top-0 left-0"
        style={{ width: CANVAS_W, height: CANVAS_H }}
      />
    </div>
  );
}
