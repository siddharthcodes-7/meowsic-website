"use client";

import { useEffect, useRef } from "react";

// Trace of the white note in the supplied Meowsic icon, in its original coordinates.
const note = "M499 400 Q499 372 528 361 L859 241 Q891 231 891 268 L891 811 C891 887 791 965 718 940 C637 912 666 776 815 748 Q849 744 849 718 L849 471 Q849 438 820 449 L573 538 Q541 551 541 580 L541 849 C541 965 390 1034 339 962 C297 903 370 810 468 799 Q499 796 499 771Z";

function sampleMark(coffee: boolean) {
  const mask = document.createElement("canvas");
  const size = mask.width = mask.height = 80;
  const ctx = mask.getContext("2d")!;
  if (coffee) {
    ctx.fill(new Path2D("M7 31H62V41C80 33 87 61 57 62Q52 70 45 70H25Q9 67 7 31ZM62 46Q61 53 59 57C75 55 75 41 62 46ZM4 73H70Q68 77 62 77H12Q6 77 4 73Z"), "evenodd");
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    for (const x of [23, 35, 47]) {
      const y = x === 35 ? 3 : 9;
      ctx.stroke(new Path2D(`M${x} 24 C${x + 7} 17 ${x - 7} 14 ${x} ${y}`));
    }
  } else {
    ctx.scale(size / 762, size / 762);
    ctx.translate(-228, -236);
    ctx.fill(new Path2D(note));
  }
  const pixels = ctx.getImageData(0, 0, size, size).data;
  const points = [];
  for (let i = 0; i < size * size; i++) {
    if (pixels[i * 4 + 3] < 110) continue;
    points.push({ x: (i % size + .5) / size - .5, y: (Math.floor(i / size) + .5) / size - .5,
      seed: Math.random(), dx: 0, dy: 0 });
  }
  return points;
}

export default function AntigravityCanvas({ coffee, paused }: { coffee: boolean; paused: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const toggle = useRef<((pause: boolean) => void) | null>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const anchor = mark.current!;
    const context = canvas.getContext("2d");
    if (!context) return;
    const ctx = context;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const points = sampleMark(coffee);
    let width = 0, height = 0, size = 0, cy = 0;
    let frame = 0, last = 0;
    let start = performance.now(), stoppedAt = 0;
    let mx = -1000, my = -1000;
    const dust = Array.from({ length: 1800 }, () => ({
      dx: 0, dy: 0, seed: Math.random(), offset: Math.random() * 6.28,
    }));

    function draw(now: number) {
      const still = reduced.matches;
      const t = still ? 0 : ((stoppedAt || now) - start) / 1000;
      const cx = width / 2;
      const y0 = cy + 4 * Math.sin(t * 1.3);
      const str = still ? 0 : Math.max(0, 1 - t / 1.15) ** 4;
      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = "round";
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = "#a8cfff";

      // A pointer pulls the outer field into a loose spiral. Keep the reading area quiet.
      const spacing = Math.max(width < 700 ? 23 : 30, Math.sqrt(width * height / 1650));
      const cols = Math.ceil(width / spacing);
      const n = Math.min(dust.length, cols * Math.ceil(height / spacing));
      for (let i = 0; i < n; i++) {
        const d = dust[i];
        const row = Math.floor(i / cols);
        const col = i % cols;
        const x = (col + .5) * spacing + Math.cos(t * .25 + row * .18) * 24 + d.seed * 6;
        const y = (row + .5) * spacing + Math.sin(t * .33 + col * .16) * 32 + Math.sin(d.offset) * 4;
        const dx = x - mx, dy = y - my;
        const pull = still ? 0 : Math.max(0, 1 - Math.hypot(dx, dy) / Math.min(320, width * .5)) ** 2;
        const angle = Math.atan2(dy, dx) + 1.05;
        d.dx += (Math.cos(angle) * 100 * pull - d.dx) * .12;
        d.dy += (Math.sin(angle) * 100 * pull - d.dy) * .12;
        const px = x + d.dx, py = y + d.dy;
        const wave = Math.sin((x - cx) / width * 7 + t * .28) * height * .16;
        const band = Math.exp(-(((y - cy - wave) / (height * .19)) ** 2));
        const edge = Math.min(1, Math.hypot((x - cx) / (.45 * width), (y - cy) / (.42 * height)));
        ctx.globalAlpha = Math.min(.95, (.06 + band * .45) * (.26 + d.seed * .74) * edge + pull);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + 2 * d.seed * band + d.dx * .12, py - band * d.seed + d.dy * .12);
        ctx.stroke();
      }

      // A local push scatters the dots before they return to the original silhouette.
      const reach = size * .48;
      for (const p of points) {
        const x = cx + p.x * size, y = y0 + p.y * size;
        const dx = x - mx, dy = y - my;
        const force = still ? 0 : Math.max(0, 1 - Math.hypot(dx, dy) / reach) ** 2;
        if (force) {
          const a = Math.atan2(dy, dx) + p.seed * 2.4 - .8;
          const r = force * size * (.12 + .72 * p.seed);
          p.dx += (Math.cos(a) * r - p.dx) * .15;
          p.dy += (Math.sin(a) * r - p.dy) * .15;
        } else {
          p.dx *= .85;
          p.dy *= .85;
        }
        const light = .5 + .5 * Math.cos(p.x * 5 + p.y * 6 - t * 1.2);
        ctx.globalAlpha = .52 + .32 * p.seed + .16 * light;
        ctx.fillStyle = force > .08 ? "#74baff" : p.seed + light * .48 - p.y * .36 > .64 ? "#eef6ff" : "#92bfff";
        ctx.beginPath();
        ctx.arc(x + p.dx + str * (p.seed - .5) * 340, y + p.dy + str * p.y * 165,
          size / 80 * (.26 + p.seed * .12 + light * .05), 0, 2 * Math.PI);
        ctx.fill();
      }
    }

    function tick(now: number) {
      if (now - last >= 1000 / 45) { draw(now); last = now; }
      frame = requestAnimationFrame(tick);
    }
    function refresh() {
      cancelAnimationFrame(frame);
      if (document.hidden) return;
      const box = canvas.getBoundingClientRect();
      const icon = anchor.getBoundingClientRect();
      width = box.width;
      height = box.height;
      size = icon.width;
      cy = icon.top - box.top + icon.height / 2;
      const dpr = Math.min(2, window.devicePixelRatio);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(performance.now());
      if (!stoppedAt && !reduced.matches) frame = requestAnimationFrame(tick);
    }
    toggle.current = paused => {
      if (paused) {
        stoppedAt = performance.now();
        cancelAnimationFrame(frame);
      } else if (stoppedAt) {
        start += performance.now() - stoppedAt;
        stoppedAt = 0;
        refresh();
      }
    };
    function move(event: PointerEvent) {
      mx = event.clientX;
      my = event.clientY + window.scrollY;
    }
    function leave() { mx = my = -1000; }
    function end(event: PointerEvent) { if (event.pointerType !== "mouse") leave(); }
    const observer = new ResizeObserver(refresh);
    observer.observe(canvas);
    observer.observe(anchor);
    if (anchor.nextElementSibling) observer.observe(anchor.nextElementSibling);
    window.addEventListener("pointermove", move, {passive:true});
    window.addEventListener("pointerdown", move, {passive:true});
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", leave);
    window.addEventListener("blur", leave);
    document.documentElement.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", refresh);
    reduced.addEventListener("change", refresh);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", leave);
      window.removeEventListener("blur", leave);
      document.documentElement.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", refresh);
      reduced.removeEventListener("change", refresh);
    };
  }, [coffee]);

  useEffect(() => { toggle.current?.(paused); }, [paused]);

  return (
    <>
      <canvas ref={ref} aria-hidden className="sky" />
      <div ref={mark} aria-hidden className="emblem" />
    </>
  );
}
