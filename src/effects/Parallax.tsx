"use client";

export const css =
  ".fx-Parallax{position:relative;isolation:isolate;display:flex;justify-content:center;align-items:center;width:100%;min-height:190px;overflow:hidden;color:var(--accent);div{width:100%;height:180px;overflow:auto;background:linear-gradient(to top,transparent,#151529)}strong{display:block;padding:55px 18px;font-size:32px;translate:0 var(--distance,0)}b{display:block;text-align:right;font-size:98px;padding-right:10%;padding-bottom:155px;text-shadow:0 0 24px}}@media(prefers-reduced-motion:reduce){.fx-Parallax *{animation:none!important;transition:none!important;translate:none!important}}";
export default function Parallax({
  color = "#bcfa69",
  speed = 1,
  text = "Scroll ?",
}) {
  const vars = {
    "--accent": color,
    "--time": 2.5 / speed + "s",
    position: "relative" as const,
  };
  return (
    <div className="fx-Parallax" style={vars}>
      <style>{css}</style>
      <div
        tabIndex={0}
        onScroll={(e) =>
          e.currentTarget.style.setProperty(
            "--distance",
            e.currentTarget.scrollTop * 0.62 + "px",
          )
        }
      >
        <strong>{text}</strong>
        <b>?</b>
      </div>
    </div>
  );
}
