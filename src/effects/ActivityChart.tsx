"use client";
import { useState } from "react";
export const css =
  ".fx-ActivityChart{position:relative;isolation:isolate;display:flex;justify-content:center;align-items:center;width:100%;min-height:190px;overflow:hidden;color:var(--accent);div{width:80%;height:95px;display:flex;align-items:end;gap:6px;position:relative}button{flex:1;background:currentColor;color:inherit;border:none;border-radius:5px;transform-origin:bottom;animation:moveActivityChart calc(var(--time)/3) both;cursor:pointer}strong{position:absolute;bottom:106%}}@keyframes moveActivityChart{from{transform:scaleY(0)}}@media(prefers-reduced-motion:reduce){.fx-ActivityChart *{animation:none!important;transition:none!important;translate:none!important}}";
export default function ActivityChart({
  color = "#bcfa69",
  speed = 1,
  text = "Activity",
  values = [40, 52, 39, 77, 93, 62, 48, 89, 66, 49],
}) {
  const [index, set] = useState(4);
  const vars = {
    "--accent": color,
    "--time": 2.5 / speed + "s",
    position: "relative" as const,
  };
  return (
    <div className="fx-ActivityChart" style={vars}>
      <style>{css}</style>
      <div>
        {values.map((n, i) => (
          <button
            key={i}
            aria-label={"Day " + (i + 1) + ": " + n}
            onPointerEnter={() => set(i)}
            onFocus={() => set(i)}
            onClick={() => set(i)}
            style={{
              height: n + "%",
              animationDelay: ".0" + i + "s",
              opacity: index === i ? 1 : 0.55,
            }}
          />
        ))}
        <strong>
          {text} ? {values[index]}
        </strong>
      </div>
    </div>
  );
}
