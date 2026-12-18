"use client";

export const css =
  ".fx-ParticleTrail{position:relative;isolation:isolate;display:flex;justify-content:center;align-items:center;width:100%;min-height:190px;overflow:hidden;color:var(--accent);i{position:absolute;left:var(--x,50%);top:var(--y,70%);width:18px;height:18px;background:currentColor;border-radius:100%;pointer-events:none;transition-property:top,left;box-shadow:0 0 18px}}@media(prefers-reduced-motion:reduce){.fx-ParticleTrail *{animation:none!important;transition:none!important;translate:none!important}}";
export default function ParticleTrail({
  color = "#bcfa69",
  speed = 1,
  text = "Move here",
}) {
  const vars = {
    "--accent": color,
    "--time": 2.5 / speed + "s",
    position: "relative" as const,
  };
  return (
    <div
      className="fx-ParticleTrail"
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
      {Array.from({ length: 10 }, (_, i) => (
        <i
          key={i}
          style={{
            opacity: 1 - i * 0.085,
            scale: 1 - i * 0.065,
            transitionDuration: (i * 0.035) / speed + "s",
          }}
        />
      ))}
    </div>
  );
}
