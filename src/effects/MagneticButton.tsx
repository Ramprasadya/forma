"use client";

export const css =
  ".fx-MagneticButton{position:relative;isolation:isolate;display:flex;justify-content:center;align-items:center;width:100%;min-height:190px;overflow:hidden;color:var(--accent);button{padding:15px 28px;border:0;border-radius:48px;background:var(--accent);color:#101114;font-weight:700;translate:var(--dx,0) var(--dy,0);transition:translate .23s;cursor:pointer}}@media(prefers-reduced-motion:reduce){.fx-MagneticButton *{animation:none!important;transition:none!important;translate:none!important}}";
export default function MagneticButton({
  color = "#bcfa69",
  speed = 1,
  text = "Explore ?",
}) {
  const vars = {
    "--accent": color,
    "--time": 2.5 / speed + "s",
    position: "relative" as const,
  };
  return (
    <div
      className="fx-MagneticButton"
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
      <button type="button">{text}</button>
    </div>
  );
}
