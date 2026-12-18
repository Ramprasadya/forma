import { paint, random } from "../canvas";
export const renderer = paint(
  (ctx, { w, h, t, x, y, power, options: { colors, count } }) => {
    const n = Math.min(200, count),
      dist = w / 6;
    const nodes = Array.from({ length: n }, (_, i) => {
      const u = random(i) + 0.065 * Math.sin(t * 0.48 + i),
        v = random(i + 800) + 0.1 * Math.cos(t * 0.4 + i * 7);
      const mag = 0.48 * power * Math.exp(-9 * ((x - u) ** 2 + (y - v) ** 2));
      return [(u + (x - u) * mag) * w, (v + (y - v) * mag) * h];
    });
    ctx.lineWidth = Math.max(0.6, w / 950);
    nodes.forEach(([u, v], i) => {
      for (let j = 0; j < i; j++) {
        const [a, b] = nodes[j],
          d = Math.hypot(u - a, v - b);
        if (d > dist) continue;
        ctx.globalAlpha = (1 - d / dist) * 0.56;
        ctx.strokeStyle = colors[i % 3];
        ctx.beginPath();
        ctx.moveTo(u, v);
        ctx.lineTo(a, b);
        ctx.stroke();
      }
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = colors[i % 3];
      ctx.beginPath();
      ctx.arc(u, v, w * (0.001 + 0.002 * random(i)), 0, 7);
      ctx.fill();
    });
  },
);
