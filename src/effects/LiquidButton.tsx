"use client";

export const css =
  ".fx-LiquidButton{position:relative;isolation:isolate;display:flex;justify-content:center;align-items:center;width:100%;min-height:190px;overflow:hidden;color:var(--accent);button{color:inherit;isolation:isolate;position:relative;overflow:hidden;cursor:pointer;background:none;border:1px solid currentColor;padding:14px 24px;border-radius:12px}button:before{content:'';position:absolute;inset:0;z-index:-1;background:var(--accent);translate:0 100%;transition:translate calc(var(--time)/6);border-radius:50% 50% 0 0}button:is(:hover,:focus-visible){color:black}button:is(:hover,:focus-visible):before{translate:0 0;scale:1.6}}@media(prefers-reduced-motion:reduce){.fx-LiquidButton *{animation:none!important;transition:none!important;translate:none!important}}";
export default function LiquidButton({
  color = "#bcfa69",
  speed = 1,
  text = "Continue",
}) {
  const vars = {
    "--accent": color,
    "--time": 2.5 / speed + "s",
    position: "relative" as const,
  };
  return (
    <div className="fx-LiquidButton" style={vars}>
      <style>{css}</style>
      <button type="button">{text}</button>
    </div>
  );
}
