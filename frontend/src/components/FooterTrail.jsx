import { useEffect, useRef } from "react";
export default function FooterTrail({ reduce }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    if (reduce) return;
    const canvas = canvasRef.current,
      footer = canvas?.parentElement,
      ctx = canvas?.getContext("2d");
    if (!footer || !ctx) return;
    let points = [],
      frame = 0,
      stroke = 0,
      width = 0,
      height = 0;
    let head = null,
      target = null;
    const resize = () => {
      const rect = footer.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      points = [];
      head = null;
      target = null;
    };
    const draw = (now) => {
      frame = 0;
      if (target) {
        if (!head) {
          head = { ...target };
          points.push({ ...head, time: now, stroke });
        } else {
          const dx = target.x - head.x,
            dy = target.y - head.y;
          if (Math.hypot(dx, dy) > 0.3) {
            head = { x: head.x + dx * 0.22, y: head.y + dy * 0.22 };
            points.push({ ...head, time: now, stroke });
            if (points.length > 160) points.shift();
          }
        }
      }
      ctx.clearRect(0, 0, width, height);
      points = points.filter((p) => now - p.time < 900);
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1],
          b = points[i];
        if (a.stroke !== b.stroke) continue;
        ctx.strokeStyle = `rgba(20, 115, 100, ${0.55 * (1 - (now - b.time) / 900)})`;
        ctx.beginPath();
        const c = points[i + 1]?.stroke === b.stroke ? points[i + 1] : b;
        ctx.moveTo((a.x + b.x) / 2, (a.y + b.y) / 2);
        ctx.quadraticCurveTo(b.x, b.y, (b.x + c.x) / 2, (b.y + c.y) / 2);
        ctx.stroke();
      }
      if (points.length) frame = requestAnimationFrame(draw);
    };
    const move = (event) => {
      if (event.pointerType === "touch") return;
      const rect = footer.getBoundingClientRect();
      target = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const leave = () => {
      stroke += 1;
      head = null;
      target = null;
    };
    const observer = new ResizeObserver(resize);
    observer.observe(footer);
    resize();
    footer.addEventListener("pointermove", move);
    footer.addEventListener("pointerleave", leave);
    return () => {
      footer.removeEventListener("pointermove", move);
      footer.removeEventListener("pointerleave", leave);
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [reduce]);
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 h-full w-full"
    />
  );
}
