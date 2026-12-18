"use client";

export const css =
  ".fx-ChromaticSplit{position:relative;isolation:isolate;display:flex;justify-content:center;align-items:center;width:100%;min-height:190px;overflow:hidden;color:var(--accent);img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:grayscale(1);mix-blend-mode:screen}img:first-of-type{filter:sepia(1) saturate(6) hue-rotate(-45deg);translate:var(--dx,2px) 0}img:last-of-type{filter:sepia(1) saturate(5) hue-rotate(146deg);translate:calc(-1 * var(--dx,2px)) 0}}@media(prefers-reduced-motion:reduce){.fx-ChromaticSplit *{animation:none!important;transition:none!important;translate:none!important}}";
export default function ChromaticSplit({
  color = "#bcfa69",
  speed = 1,
  text = "Sunset",
  image = "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20480%20300%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22a%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20stop-color%3D%22%232c2187%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23ff8766%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Cpath%20fill%3D%22url(%23a)%22%20d%3D%22M0%200h480v300H0z%22%2F%3E%3Ccircle%20cx%3D%22318%22%20cy%3D%22133%22%20r%3D%2276%22%20fill%3D%22%23ffe6a1%22%2F%3E%3Cpath%20fill%3D%22%236a3fa3%22%20d%3D%22M0%20146L86%2058l137%20123%20148-52%20110%2071v100H0%22%2F%3E%3Cpath%20fill%3D%22%23301a74%22%20d%3D%22M0%20205l95-63%20125%2086%20167-76%2093%2070v80H0%22%2F%3E%3Cpath%20fill%3D%22%23160e40%22%20d%3D%22M0%20250l100-30%2087%2050%20179-70%20114%2043v60H0%22%2F%3E%3C%2Fsvg%3E",
}) {
  const vars = {
    "--accent": color,
    "--time": 2.5 / speed + "s",
    position: "relative" as const,
  };
  return (
    <div
      className="fx-ChromaticSplit"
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
      <img src={image} alt={text} />
      <img src={image} alt="" />
    </div>
  );
}
