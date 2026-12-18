import { paint } from "../canvas";
export const renderer = paint(
  (ctx, { w, h, t, x, y, power, options: { colors, count } }) => {
    const n = Math.round(Math.sqrt(count) * 10);
    for (let row = 0; row < 38; row++) {
      const depth = row / 38;
      ctx.fillStyle = colors[Math.floor(depth * 3)];
      ctx.globalAlpha = 0.28 + 0.7 * depth;
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const u = (i / n - 0.5) * (1.25 + depth * 0.35) + 0.5;
        const v = 0.35 + 0.63 * depth;
        const d = Math.hypot(u - x, ((v - y) * h) / w);
        const z =
          0.115 * Math.sin(6 * u + t + depth * 4) +
          0.08 * Math.cos(10 * u - t * 0.7 + depth * 2) +
          power * 0.115 * Math.sin(d * 32 - t * 4) * Math.exp(-5 * d);
        const r = w * (0.00095 + 0.0016 * depth);
        ctx.moveTo(u * w + r, (v + z) * h);
        ctx.arc(u * w, (v + z) * h, r, 0, 7);
      }
      ctx.fill();
    }
  },
);
