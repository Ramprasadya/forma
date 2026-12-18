"use client";
import { useRef, useState, useEffect } from "react";
export const css =
  ".fx-Scramble{position:relative;isolation:isolate;display:flex;justify-content:center;align-items:center;width:100%;min-height:190px;overflow:hidden;color:var(--accent);button{background:none;border:none;font:bold 23px monospace;color:inherit;letter-spacing:.1em;cursor:pointer}}@media(prefers-reduced-motion:reduce){.fx-Scramble *{animation:none!important;transition:none!important;translate:none!important}}";
export default function Scramble({
  color = "#bcfa69",
  speed = 1,
  text = "INTERACT",
}) {
  const [value, set] = useState("");
  const timer = useRef(0);
  useEffect(() => () => clearInterval(timer.current), []);
  function run() {
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    let n = 0;
    clearInterval(timer.current);
    timer.current = window.setInterval(() => {
      n += 0.45;
      if (n >= text.length) {
        clearInterval(timer.current);
        set("");
        return;
      }
      set(
        Array.from(text)
          .map((char, i) =>
            i < n
              ? char
              : String.fromCharCode(65 + Math.floor(Math.random() * 26)),
          )
          .join(""),
      );
    }, 45 / speed);
  }
  const vars = {
    "--accent": color,
    "--time": 2.5 / speed + "s",
    position: "relative" as const,
  };
  return (
    <div className="fx-Scramble" style={vars}>
      <style>{css}</style>
      <button onPointerEnter={run} onClick={run}>
        {value || text}
      </button>
    </div>
  );
}
