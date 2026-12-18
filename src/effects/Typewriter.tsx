"use client";

export const css =
  ".fx-Typewriter{position:relative;isolation:isolate;display:flex;justify-content:center;align-items:center;width:100%;min-height:190px;overflow:hidden;color:var(--accent);strong{font:700 21px monospace;overflow:hidden;white-space:nowrap;border-right:2px solid;animation:moveTypewriter var(--time) infinite alternate}}@keyframes moveTypewriter{0%,10%{max-width:0}80%,100%{max-width:100%}}@media(prefers-reduced-motion:reduce){.fx-Typewriter *{animation:none!important;transition:none!important;translate:none!important}}";
export default function Typewriter({
  color = "#bcfa69",
  speed = 1,
  text = "Hello, React.",
}) {
  const vars = {
    "--accent": color,
    "--time": 2.5 / speed + "s",
    position: "relative" as const,
  };
  return (
    <div className="fx-Typewriter" style={vars}>
      <style>{css}</style>
      <strong
        style={{
          width: text.length + "ch",
          animationTimingFunction: "steps(" + Math.max(1, text.length) + ")",
        }}
      >
        {text}
      </strong>
    </div>
  );
}
