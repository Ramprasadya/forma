"use client";

export const css =
  ".fx-SplitText{position:relative;isolation:isolate;display:flex;justify-content:center;align-items:center;width:100%;min-height:190px;overflow:hidden;color:var(--accent);strong{font-size:40px;white-space:pre-wrap} span{display:inline-block;animation:moveSplitText var(--time) infinite}}@keyframes moveSplitText{0%,80%,100%{transform:translateY(0)}25%{transform:translateY(-.45em);color:white}}@media(prefers-reduced-motion:reduce){.fx-SplitText *{animation:none!important;transition:none!important;translate:none!important}}";
export default function SplitText({
  color = "#bcfa69",
  speed = 1,
  text = "Design",
}) {
  const vars = {
    "--accent": color,
    "--time": 2.5 / speed + "s",
    position: "relative" as const,
  };
  return (
    <div className="fx-SplitText" style={vars}>
      <style>{css}</style>
      <strong aria-label={text}>
        {Array.from(text).map((c, i) => (
          <span aria-hidden key={i} style={{ animationDelay: i * 0.065 + "s" }}>
            {c}
          </span>
        ))}
      </strong>
    </div>
  );
}
