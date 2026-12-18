"use client";

export const css =
  ".fx-TiltCard{position:relative;isolation:isolate;display:flex;justify-content:center;align-items:center;width:100%;min-height:190px;overflow:hidden;color:var(--accent);div{display:grid;gap:24px;width:70%;padding:18px;border-radius:14px;background:linear-gradient(135deg,currentColor,#8351ff);transform:perspective(450px) rotateY(var(--ry,0deg)) rotateX(var(--rx,0deg));transition:transform .16s;box-shadow:0 14px 22px #0006}b,strong{color:#14141b}b{font-size:26px}}@media(prefers-reduced-motion:reduce){.fx-TiltCard *{animation:none!important;transition:none!important;translate:none!important}}";
export default function TiltCard({
  color = "#bcfa69",
  speed = 1,
  text = "Studio Pass",
}) {
  const vars = {
    "--accent": color,
    "--time": 2.5 / speed + "s",
    position: "relative" as const,
  };
  return (
    <div
      className="fx-TiltCard"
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
        <b>?</b>
        <strong>{text}</strong>
      </div>
    </div>
  );
}
