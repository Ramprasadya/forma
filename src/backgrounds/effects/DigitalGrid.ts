import { paint } from "../canvas";
export const renderer = paint(
  (ctx, { w, h, t, x, y, power, options: { colors, count } }) => {
    const n = Math.max(8, Math.round(Math.sqrt(count) * 2.4));
    ctx.lineWidth = Math.max(0.7, w / 950);
    const draw = (u: number, d: number) => {
      const a = 0.5 + u * (0.14 + 2.5 * d),
        b = 0.25 + 0.85 * d * d;
      const strength = power * Math.exp(-16 * ((a - x) ** 2 + (b - y) ** 2));
      ctx.lineTo((a + (a - x) * strength * 0.4) * w, (b - strength * 0.15) * h);
    };
    for (let i = -n; i <= n; i++) {
      ctx.beginPath();
      ctx.strokeStyle = colors[0];
      ctx.globalAlpha = 0.5;
      for (let j = 0; j <= 64; j++) draw(i / n, j / 64);
      ctx.stroke();
    }
    for (let row = 0; row < n; row++) {
      const d = ((row + t * 2) % n) / n;
      ctx.beginPath();
      ctx.globalAlpha = 0.14 + 0.8 * d;
      ctx.strokeStyle = colors[1];
      for (let j = -80; j <= 80; j++) draw(j / 80, d);
      ctx.stroke();
    }
    const glow = ctx.createLinearGradient(0, h * 0.05, 0, h * 0.7);
    glow.addColorStop(0, colors[2] + "00");
    glow.addColorStop(0.35, colors[2] + "77");
    glow.addColorStop(1, colors[2] + "00");
    ctx.globalAlpha = 1;
    ctx.fillStyle = glow;
    ctx.fillRect(-w, 0, 3 * w, h);
  },
);
