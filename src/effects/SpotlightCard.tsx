"use client";

export const css =
  ".fx-SpotlightCard{position:relative;isolation:isolate;display:flex;justify-content:center;align-items:center;width:100%;min-height:190px;overflow:hidden;color:var(--accent);div{width:78%;padding:32px 18px;border-radius:14px;background:radial-gradient(circle at var(--x,50%) var(--y,50%),color-mix(in srgb,currentColor,transparent 72%),transparent 65%),#101016;border:1px solid currentColor}strong{font-size:22px}p{font-size:12px;margin:10px 0 0;color:white}}@media(prefers-reduced-motion:reduce){.fx-SpotlightCard *{animation:none!important;transition:none!important;translate:none!important}}";
export default function SpotlightCard({
  color = "#bcfa69",
  speed = 1,
  text = "Lumina",
}) {
  const vars = {
    "--accent": color,
    "--time": 2.5 / speed + "s",
    position: "relative" as const,
  };
  return (
    <div
      className="fx-SpotlightCard"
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
      <div>
        <strong>{text}</strong>
        <p>Interactive surfaces</p>
      </div>
    </div>
  );
}
