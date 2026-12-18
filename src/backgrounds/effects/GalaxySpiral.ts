import { paint, random } from "../canvas";
export const renderer = paint(
  (ctx, { w, h, t, x, y, power, options: { colors, count } }) => {
    const angle = 0.4 + (x - 0.5) * power;
    ctx.translate(w / 2, h / 2);
    ctx.rotate(-0.32);
    ctx.scale(1, 0.72 + (y - 0.5) * power * 0.55);
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 24 * count; i++) {
      const r = random(i) ** 1.4;
      const a =
        (i % 4) * 1.571 +
        6 * r +
        angle +
        (t * 0.16) / (0.6 + r) +
        0.58 * (random(i + 170) - 0.5);
      const d = r * w * 0.53;
      ctx.globalAlpha = 0.22 + 0.56 * random(i + 520);
      ctx.fillStyle = colors[i % 3];
      const size = (0.0006 + 0.002 * random(900 + i)) * w;
      ctx.fillRect(
        Math.cos(a) * d + (random(i * 7) - 0.5) * w * 0.044,
        Math.sin(a) * d + (random(i * 13) - 0.5) * h * 0.09,
        size,
        size,
      );
    }
    const core = ctx.createRadialGradient(0, 0, 0, 0, 0, w * 0.24);
    core.addColorStop(0, "white");
    core.addColorStop(0.21, colors[1] + "85");
    core.addColorStop(1, colors[0] + "00");
    ctx.globalAlpha = 0.7;
    ctx.fillStyle = core;
    ctx.fillRect(-w, -h, 2 * w, 2 * h);
  },
);
