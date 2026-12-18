"use client";
import { useState } from "react";
export const css =
  ".fx-SpringPad{position:relative;isolation:isolate;display:flex;justify-content:center;align-items:center;width:100%;min-height:190px;overflow:hidden;color:var(--accent);button{border:none;border-radius:50%;width:92px;height:92px;background:var(--accent);color:black;font-weight:bold;cursor:pointer;animation:moveSpringPad calc(var(--time)/2) both}button[aria-pressed=true]{animation:none;transform:scale(.67) translateY(20px)}}@keyframes moveSpringPad{0%{transform:scale(.67) translateY(20px)}25%{transform:scale(1.17) translateY(-14px)}48%{transform:scale(.9) translateY(6px)}70%{transform:scale(1.05) translateY(-3px)}100%{transform:scale(1)}}@media(prefers-reduced-motion:reduce){.fx-SpringPad *{animation:none!important;transition:none!important;translate:none!important}}";
export default function SpringPad({
  color = "#bcfa69",
  speed = 1,
  text = "Release",
}) {
  const [held, set] = useState(false);
  const vars = {
    "--accent": color,
    "--time": 2.5 / speed + "s",
    position: "relative" as const,
  };
  return (
    <div className="fx-SpringPad" style={vars}>
      <style>{css}</style>
      <button
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          set(true);
        }}
        onPointerUp={() => set(false)}
        onPointerCancel={() => set(false)}
        aria-pressed={held}
      >
        {text}
      </button>
    </div>
  );
}
