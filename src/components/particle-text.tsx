import { useEffect, useRef } from "react";

// A highlighted word made of tiny dots, coloured across the site's signal
// colours and underlined by hand. The pointer sweeps the dots aside; they spring
// home with a little wobble, glowing while they move.
//
// The real text stays in the page (for layout, screen readers and search) and is
// only made see-through once the dots have been drawn over it. With reduced
// motion, or without canvas, it simply stays as ordinary text.

type Dot = { hx: number; hy: number; x: number; y: number; vx: number; vy: number };

const SPRING = 0.045; // pull towards home
const DAMPING = 0.88; // below 1; closer to 1 wobbles for longer
const PUSH = 2.4; // shove away from the pointer
const SWEEP = 0.12; // how much of the pointer's own movement the dots pick up
const STEP_MS = 1000 / 60; // physics runs at the same pace on every screen
const COLOURS = ["--signal-blue", "--signal-violet", "--signal-red"]; // left to right

export function ParticleText({ text }: { text: string }) {
  const rootRef = useRef<HTMLSpanElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const baselineRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const label = textRef.current;
    const baseline = baselineRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!root || !label || !baseline || !canvas || !ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let dots: Dot[] = [];
    let width = 0;
    let height = 0;
    let dotSize = 1;
    let radius = 40;
    let paint: CanvasGradient | string = "";
    const halo = document.createElement("canvas");
    let frame = 0;
    let last = 0;
    let lag = 0;
    const pointer = { x: 0, y: 0, dx: 0, dy: 0, active: false };

    // A soft round light, stamped behind moving dots.
    halo.width = halo.height = 64;
    const h = halo.getContext("2d");
    if (h) {
      const fade = h.createRadialGradient(32, 32, 0, 32, 32, 32);
      fade.addColorStop(0, "rgba(0,0,0,0.55)");
      fade.addColorStop(1, "rgba(0,0,0,0)");
      h.fillStyle = fade;
      h.fillRect(0, 0, 64, 64);
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const spread = dotSize * 8;
      for (const dot of dots) {
        const energy = Math.min(1, Math.hypot(dot.vx, dot.vy) * 0.45);
        if (energy <= 0.06) continue;
        ctx.globalAlpha = energy * 0.6;
        ctx.drawImage(halo, dot.x - spread / 2, dot.y - spread / 2, spread, spread);
      }
      ctx.globalAlpha = 1;
      ctx.beginPath();
      for (const dot of dots) {
        const size = dotSize * (1 + Math.min(1, Math.hypot(dot.vx, dot.vy) * 0.45) * 0.35);
        ctx.moveTo(dot.x + size / 2, dot.y);
        ctx.arc(dot.x, dot.y, size / 2, 0, Math.PI * 2);
      }
      ctx.fill();
      // Tint everything drawn so far (dots and their light) in one pass.
      ctx.globalCompositeOperation = "source-in";
      ctx.fillStyle = paint;
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#000";
    };

    // Move every dot one step; returns whether anything is still moving.
    const step = () => {
      let moving = false;
      for (const dot of dots) {
        dot.vx += (dot.hx - dot.x) * SPRING;
        dot.vy += (dot.hy - dot.y) * SPRING;
        if (pointer.active) {
          const awayX = dot.x - pointer.x;
          const awayY = dot.y - pointer.y;
          const distance = Math.hypot(awayX, awayY);
          if (distance < radius && distance > 0) {
            const force = (1 - distance / radius) ** 2;
            dot.vx += (awayX / distance) * force * PUSH + pointer.dx * force * SWEEP;
            dot.vy += (awayY / distance) * force * PUSH + pointer.dy * force * SWEEP;
          }
        }
        dot.vx *= DAMPING;
        dot.vy *= DAMPING;
        dot.x += dot.vx;
        dot.y += dot.vy;
        if (Math.abs(dot.vx) + Math.abs(dot.vy) > 0.03) moving = true;
      }
      pointer.dx = 0;
      pointer.dy = 0;
      return moving;
    };

    const tick = (now: number) => {
      lag = Math.min(lag + now - last, STEP_MS * 4);
      last = now;
      let moving = true;
      while (lag >= STEP_MS) {
        moving = step();
        lag -= STEP_MS;
      }
      draw();
      // Once everything is still, stop until the pointer comes back.
      frame = moving ? requestAnimationFrame(tick) : 0;
    };

    const wake = () => {
      if (frame || dots.length === 0) return;
      last = performance.now();
      lag = STEP_MS;
      frame = requestAnimationFrame(tick);
    };

    // Draw the word off screen and keep a dot wherever there is ink.
    const build = () => {
      const style = getComputedStyle(root);
      const fontSize = parseFloat(style.fontSize);
      // Room around the word so scattered dots aren't clipped.
      const bleed = Math.ceil(fontSize);
      width = root.offsetWidth + bleed * 2;
      height = root.offsetHeight + bleed * 2;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      canvas.style.left = canvas.style.top = `${-bleed}px`;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

      const mask = document.createElement("canvas");
      mask.width = canvas.width;
      mask.height = canvas.height;
      const m = mask.getContext("2d", { willReadFrequently: true });
      if (!m) return;
      m.scale(ratio, ratio);
      m.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      if ("letterSpacing" in m) m.letterSpacing = style.letterSpacing;
      const base = bleed + baseline.offsetTop;
      m.fillText(text, bleed, base);
      // A hand-drawn underline, thick in the middle and tapered at the ends.
      const from = bleed;
      const to = bleed + root.offsetWidth;
      const middle = (from + to) / 2;
      const y = base + fontSize * 0.14;
      m.beginPath();
      m.moveTo(from, y + fontSize * 0.04);
      m.quadraticCurveTo(middle, y - fontSize * 0.07, to, y - fontSize * 0.01);
      m.quadraticCurveTo(middle, y + fontSize * 0.03, from, y + fontSize * 0.04);
      m.fill();
      const pixels = m.getImageData(0, 0, mask.width, mask.height).data;

      const gap = Math.max(0.9, fontSize / 90);
      dotSize = gap * 1.35;
      radius = Math.max(28, fontSize * 0.42);
      dots = [];
      for (let gy = 0; gy < height; gy += gap) {
        for (let gx = 0; gx < width; gx += gap) {
          // a little jitter, so it reads as grain rather than a grid
          const x = gx + (Math.random() - 0.5) * gap * 0.5;
          const y = gy + (Math.random() - 0.5) * gap * 0.5;
          const index = (Math.round(y * ratio) * mask.width + Math.round(x * ratio)) * 4 + 3;
          if ((pixels[index] ?? 0) > 128) dots.push({ hx: x, hy: y, x, y, vx: 0, vy: 0 });
        }
      }
      if (dots.length === 0) return;

      const gradient = ctx.createLinearGradient(bleed, 0, bleed + root.offsetWidth, 0);
      COLOURS.forEach((name, index) => {
        const colour = style.getPropertyValue(name).trim() || style.color;
        gradient.addColorStop(index / (COLOURS.length - 1), colour);
      });
      paint = gradient;
      label.style.color = "transparent";
      draw();
    };

    // The canvas never takes the pointer itself, so it blocks nothing nearby.
    const track = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      const x = event.clientX - box.left;
      const y = event.clientY - box.top;
      const inside = x >= 0 && y >= 0 && x <= box.width && y <= box.height;
      if (!inside && !pointer.active) return;
      pointer.dx = pointer.active ? x - pointer.x : 0;
      pointer.dy = pointer.active ? y - pointer.y : 0;
      pointer.x = x;
      pointer.y = y;
      pointer.active = inside;
      wake();
    };
    const release = () => {
      if (!pointer.active) return;
      pointer.active = false;
      wake();
    };
    // A finger lifting is gone; a mouse button lifting is still hovering.
    const lift = (event: PointerEvent) => {
      if (event.pointerType === "touch") release();
    };

    window.addEventListener("pointermove", track, { passive: true });
    window.addEventListener("pointerdown", track, { passive: true });
    window.addEventListener("pointerup", lift, { passive: true });
    window.addEventListener("pointercancel", release, { passive: true });
    document.documentElement.addEventListener("pointerleave", release);

    // Rebuild when the type changes size, and once the web font has arrived.
    const resize = new ResizeObserver(build);
    resize.observe(root);
    document.fonts.addEventListener("loadingdone", build);
    void document.fonts.ready.then(() => {
      if (root.isConnected) build();
    });

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      document.fonts.removeEventListener("loadingdone", build);
      window.removeEventListener("pointermove", track);
      window.removeEventListener("pointerdown", track);
      window.removeEventListener("pointerup", lift);
      window.removeEventListener("pointercancel", release);
      document.documentElement.removeEventListener("pointerleave", release);
      label.style.color = "";
      dots = [];
    };
  }, [text]);

  return (
    <span ref={rootRef} className="relative inline-block [touch-action:pan-y_pinch-zoom]">
      <span ref={textRef}>{text}</span>
      {/* sits on the text's baseline, so the dots line up with the letters */}
      <span ref={baselineRef} aria-hidden="true" className="inline-block h-0 w-0 align-baseline" />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute max-w-none"
      />
    </span>
  );
}
