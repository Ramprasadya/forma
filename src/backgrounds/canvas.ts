import type { Renderer, Frame } from "./types";
export function paint(
  render: (ctx: CanvasRenderingContext2D, f: Frame) => void,
): Renderer {
  return (canvas) => {
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return null;
    return {
      draw(f) {
        ctx.save();
        const [a, , c] = f.options.colors;
        ctx.fillStyle = "#050811";
        ctx.fillRect(0, 0, f.w, f.h);
        const bg = ctx.createRadialGradient(
          f.w * f.x,
          f.h * f.y,
          0,
          f.w * f.x,
          f.h * f.y,
          Math.max(f.w, f.h),
        );
        bg.addColorStop(0, a + "38");
        bg.addColorStop(1, c + "0a");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, f.w, f.h);
        const dx = f.options.direction === "Vertical" ? 0 : 1,
          dy = f.options.direction === "Horizontal" ? 0 : 1;
        ctx.translate(
          dx * f.w * 0.018 * Math.sin(f.t),
          dy * f.h * 0.03 * Math.sin(f.t) + 0.012 * f.h * Math.sin(f.scroll),
        );
        render(ctx, f);
        ctx.restore();
      },
    };
  };
}
export function random(i: number) {
  const k = Math.sin(i * 138.23 + 6.71) * 8321.13;
  return k - Math.floor(k);
}
