import { paint } from "../canvas";
export const renderer = paint(
  (ctx, { w, h, t, x, y, power, options: { colors, count } }) => {
    const step = w / Math.max(16, Math.round(Math.sqrt(count) * 4.8));
    for (let i = -2; i < w / step + 2; i++)
      for (let j = -2; j < h / step + 2; j++) {
        const a = i * step,
          b = j * step,
          dx = a - x * w,
          dy = b - y * h;
        const d = Math.hypot(dx, dy),
          pulse = 0.5 + 0.5 * Math.cos(d / (step * 2) - t * 2);
        const shift = power * 3 * Math.exp((-d * 8) / w);
        ctx.beginPath();
        ctx.fillStyle = colors[(i + j + 600) % 3];
        ctx.globalAlpha = 0.18 + 0.61 * pulse;
        ctx.arc(
          a + dx * shift,
          b + dy * shift,
          step * (0.06 + 0.1 * pulse),
          0,
          7,
        );
        ctx.fill();
      }
  },
);
