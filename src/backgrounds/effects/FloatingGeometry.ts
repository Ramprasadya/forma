import { paint, random } from "../canvas";
export const renderer = paint(
  (ctx, { w, h, t, x, y, power, options: { colors, count } }) => {
    for (let i = 0; i < Math.ceil(count / 6); i++) {
      const z = 0.35 + 0.65 * random(i + 90),
        r = z * w * 0.069,
        angle = t * 0.34 + i;
      const cx = w * (random(i) + power * (x - 0.5) * 0.26 * z),
        cy =
          h *
          (random(i + 31) +
            Math.sin(angle) * 0.09 +
            power * (y - 0.5) * 0.26 * z);
      const points = Array.from({ length: 8 }, (_, k) => {
        const u = k & 1 ? 1 : -1,
          v = k & 2 ? 1 : -1,
          d = k & 4 ? 1 : -1;
        const a = u * Math.cos(angle) + d * Math.sin(angle),
          b = d * Math.cos(angle) - u * Math.sin(angle);
        return [
          cx + r * a,
          cy + r * (v * 0.85 + b * 0.526),
          v * -0.526 + b * 0.85,
        ];
      });
      const faces = [
        [0, 1, 3, 2],
        [4, 5, 7, 6],
        [0, 4, 6, 2],
        [1, 5, 7, 3],
        [0, 1, 5, 4],
        [2, 3, 7, 6],
      ];
      const depth = (face: number[]) =>
        face.reduce((sum, k) => sum + points[k][2], 0);
      for (const face of faces.sort((a, b) => depth(a) - depth(b))) {
        ctx.beginPath();
        for (const k of face) ctx.lineTo(points[k][0], points[k][1]);
        ctx.closePath();
        ctx.fillStyle = colors[i % 3];
        ctx.globalAlpha = z * (0.13 + 0.028 * depth(face));
        ctx.fill();
        ctx.strokeStyle = colors[(i + 1) % 3];
        ctx.globalAlpha = z * 0.6;
        ctx.stroke();
      }
    }
  },
);
