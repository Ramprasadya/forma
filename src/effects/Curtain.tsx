"use client";
import { useState } from "react";
export const css =
  ".fx-Curtain{position:relative;isolation:isolate;display:flex;justify-content:center;align-items:center;width:100%;min-height:190px;overflow:hidden;color:var(--accent);button{position:relative;overflow:hidden;width:100%;height:190px;border:0;cursor:pointer;font-size:20px}i{position:absolute;inset:0;background:#9a76ff;animation:moveCurtain calc(var(--time)/3) both}}@keyframes moveCurtain{from{translate:-100%}to{translate:100%}}@media(prefers-reduced-motion:reduce){.fx-Curtain *{animation:none!important;transition:none!important;translate:none!important}}";
export default function Curtain({
  color = "#bcfa69",
  speed = 1,
  text = "Switch view",
}) {
  const [open, set] = useState(false);
  const vars = {
    "--accent": color,
    "--time": 2.5 / speed + "s",
    position: "relative" as const,
  };
  return (
    <div className="fx-Curtain" style={vars}>
      <style>{css}</style>
      <button
        onClick={() => set(!open)}
        style={{
          background: open ? color : "#12121b",
          color: open ? "#101014" : color,
        }}
      >
        <i key={String(open)} />
        {text} {open ? "02" : "01"}
      </button>
    </div>
  );
}
