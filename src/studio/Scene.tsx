import type { CSSProperties, ReactNode } from "react";
import type { SceneConfig } from "./config";
import css from "./scene.css?raw";
export function Scene({
  config,
  layers,
  model,
  paused = false,
}: {
  config: SceneConfig;
  layers: ReactNode[];
  model: ReactNode;
  paused?: boolean;
}) {
  // Shared composition
  const c = config;
  const vars = {
    "--fm-color": c.color,
    "--fm-accent": c.accent,
    "--period": 3 / c.speed + "s",
    height: c.height,
  };
  return (
    <div
      className="fm-scene"
      style={vars as CSSProperties}
      onPointerMove={(e) => {
        const node = e.currentTarget,
          r = node.getBoundingClientRect(),
          x = (e.clientX - r.left) / r.width,
          y = (e.clientY - r.top) / r.height;
        node.style.setProperty("--mx", x * 100 + "%");
        node.style.setProperty("--my", y * 100 + "%");
        node.style.setProperty("--dx", (x - 0.5) * 32 + "px");
        node.style.setProperty("--dy", (y - 0.5) * 32 + "px");
      }}
      onPointerLeave={(e) => {
        e.currentTarget.style.setProperty("--dx", "0px");
        e.currentTarget.style.setProperty("--dy", "0px");
      }}
    >
      <style>{css}</style>
      {layers.map((child, i) => (
        <div
          className="fm-layer"
          key={i}
          style={{ mixBlendMode: c.layers[i].blend }}
        >
          {child}
        </div>
      ))}
      {["Spotlight", "Trail"].includes(c.cursor) && (
        <div className={"fm-cursor " + c.cursor}>
          {c.cursor === "Trail" &&
            [0, 1, 2, 3, 4].map((i) => (
              <i
                key={i}
                style={{
                  transition: "left " + i * 0.07 + "s,top " + i * 0.07 + "s",
                  opacity: 1 - i * 0.16,
                }}
              />
            ))}
        </div>
      )}
      <div className={"fm-grid " + c.align + " " + c.cursor}>
        {(c.heading || c.description || c.cta) && (
          <div className="fm-copy">
            {c.heading && (
              <h1
                className={c.preset}
                style={{
                  animationName: "fm" + c.preset,
                  animationPlayState: paused ? "paused" : "running",
                }}
              >
                {c.heading}
              </h1>
            )}
            {c.description && <p>{c.description}</p>}
            {c.cta && (
              <a
                href={
                  /^(https?:\/\/|#|\/|mailto:)/i.test(c.href) ? c.href : "#"
                }
                className={c.button}
              >
                {c.cta}
              </a>
            )}
          </div>
        )}
        {model && <div className="fm-model">{model}</div>}
      </div>
    </div>
  );
}
