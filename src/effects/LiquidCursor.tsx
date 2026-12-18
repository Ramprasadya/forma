"use client";

export const css =
  ".fx-LiquidCursor{position:relative;isolation:isolate;display:flex;justify-content:center;align-items:center;width:100%;min-height:190px;overflow:hidden;color:var(--accent);strong{font-size:44px}i{position:absolute;width:76px;height:76px;border-radius:42% 58% 55% 45%;background:currentColor;mix-blend-mode:difference;top:var(--y,50%);left:var(--x,50%);translate:-50% -50%;transition:all .16s;animation:moveLiquidCursor var(--time) infinite linear}}@keyframes moveLiquidCursor{to{rotate:360deg}}@media(prefers-reduced-motion:reduce){.fx-LiquidCursor *{animation:none!important;transition:none!important;translate:none!important}}";
export default function LiquidCursor({
  color = "#bcfa69",
  speed = 1,
  text = "Liquid",
}) {
  const vars = {
    "--accent": color,
    "--time": 2.5 / speed + "s",
    position: "relative" as const,
  };
  return (
    <div
      className="fx-LiquidCursor"
      style={vars}
      onPointerMove={(e) => {
        const node = e.currentTarget,
          r = node.getBoundingClientRect(),
          x = (e.clientX - r.left) / r.width,
          y = (e.clientY - r.top) / r.height;
        node.style.setProperty("--x", x * 100 + "%");
        node.style.setProperty("--y", y * 100 + "%");
        node.style.setProperty("--dx", (x - 0.5) * 40 + "px");
        node.style.setProperty("--dy", (y - 0.5) * 44 + "px");
        node.style.setProperty("--rx", (y - 0.5) * -50 + "deg");
        node.style.setProperty("--ry", (x - 0.5) * 50 + "deg");
      }}
      onPointerLeave={(e) => {
        for (const name of ["x", "y", "dx", "dy", "rx", "ry"])
          e.currentTarget.style.removeProperty("--" + name);
      }}
    >
      <style>{css}</style>
      <strong>{text}</strong>
      <i />
    </div>
  );
}
