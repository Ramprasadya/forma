import { paint, random } from "../canvas";
export const renderer = paint(
  (ctx, { w, h, t, x, y, power, options: { colors, count } }) => {
    const cx = w * (0.5 + (x - 0.5) * power * 0.76),
      cy = h * (0.5 + (y - 0.5) * power * 0.76);
    for (let i = 1; i <= count * 5; i++) {
      const depth = (random(i) + t * (0.18 + 0.3 * random(i + 800))) % 1;
      const a = random(i * 47) * Math.PI * 2;
      const d = depth ** 3 * w;
      const dx = Math.cos(a) * d,
        dy = Math.sin(a) * d;
      ctx.beginPath();
      ctx.moveTo(cx + dx, cy + dy);
      ctx.lineTo(cx + dx * (1 + 0.24 * depth), cy + dy * (1 + 0.24 * depth));
      ctx.globalAlpha = depth;
      ctx.lineWidth = 0.5 + (depth * depth * w) / 460;
      ctx.strokeStyle = colors[i % 3];
      ctx.stroke();
    }
  },
);
