"use client";
import { useState } from "react";
export const css =
  ".fx-FloatingDock{position:relative;isolation:isolate;display:flex;justify-content:center;align-items:center;width:100%;min-height:190px;overflow:hidden;color:var(--accent);div{position:relative;display:flex;gap:6px;padding:8px;background:#ffffff10;border-radius:20px}button{border:0;background:#ffffff12;border-radius:14px;color:inherit;font-size:24px;transition:transform calc(var(--time)/10);width:42px;height:42px;cursor:pointer}button:hover{transform:scale(1.2) translateY(-9px)}button[aria-pressed=true]{color:black;background:var(--accent)}small{position:absolute;top:120%;width:100%;text-align:center}}@media(prefers-reduced-motion:reduce){.fx-FloatingDock *{animation:none!important;transition:none!important;translate:none!important}}";
export default function FloatingDock({
  color = "#bcfa69",
  speed = 1,
  text = "Projects",
}) {
  const [index, set] = useState(1);
  const vars = {
    "--accent": color,
    "--time": 2.5 / speed + "s",
    position: "relative" as const,
  };
  return (
    <div className="fx-FloatingDock" style={vars}>
      <style>{css}</style>
      <div>
        {["Home", text, "Work", "Inbox"].map((v, i) => (
          <button
            key={i}
            aria-pressed={index === i}
            title={v}
            onClick={() => set(i)}
          >
            {["?", "?", "?", "?"][i]}
          </button>
        ))}
        <small>{["Home", text, "Work", "Inbox"][index]}</small>
      </div>
    </div>
  );
}
