import { paint } from "../canvas";
export const renderer = paint(
  (ctx, { w, h, t, x, y, power, options: { colors, count } }) => {
    const cols = 10,
      rows = Math.max(4, Math.round(count / 14));
    function node(i: number, j: number) {
      return [
        ((i + 0.24 * Math.sin(t * 0.5 + j)) * w) / cols,
        ((j + 0.35 * Math.cos(i * 17 + j + t * 0.4)) * h) / rows,
      ];
    }
    for (let i = -1; i <= cols; i++)
      for (let j = 0; j <= rows; j++) {
        const [u, v] = node(i, j);
        const speed = 1 + power * 0.45;
        const pulse = (t * 0.55 + i * 0.12 + j * 0.21 + power * 0.6) % 1;
        const signal = power * Math.exp(-6 * Math.hypot(x - u / w, y - v / h));
        for (const dir of [-1, 1]) {
          const [a, b] = node(i + 1, j + dir);
          ctx.strokeStyle = colors[j % 3];
          ctx.globalAlpha = 0.19 + signal * 0.46;
          ctx.beginPath();
          ctx.moveTo(u, v);
          ctx.lineTo(a, b);
          ctx.stroke();
          ctx.fillStyle = colors[(i + 1) % 3];
          ctx.globalAlpha = 0.68;
          ctx.beginPath();
          ctx.arc(
            u + (a - u) * pulse,
            v + (b - v) * pulse,
            w * 0.002 * speed,
            0,
            7,
          );
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.shadowColor = colors[1];
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(u, v, w * (0.003 + 0.006 * signal), 0, 7);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
  },
);
