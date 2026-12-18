import { useEffect, useState, type RefObject } from "react";
type Row = {
  engine: string;
  fps: number;
  draws?: string;
  triangles?: string;
  textures?: string;
};
export function Metrics({
  area,
  source,
}: {
  area: RefObject<HTMLElement | null>;
  source?: string;
}) {
  const [rows, set] = useState<Row[]>([]);
  useEffect(() => {
    let start = performance.now();
    const previous = new WeakMap<HTMLCanvasElement, number>();
    const timer = setInterval(() => {
      const now = performance.now();
      if (document.hidden) return;
      const canvases =
        area.current?.querySelectorAll("canvas[data-engine]") ?? [];
      set(
        Array.from(canvases).map((c) => {
          const canvas = c as HTMLCanvasElement;
          const { engine, frames, draws, triangles, textures } = canvas.dataset;
          const count = Number(frames ?? 0);
          const fps = Math.round(
            (1000 * (count - (previous.get(canvas) ?? count))) / (now - start),
          );
          previous.set(canvas, count);
          return { engine: engine!, fps, draws, triangles, textures };
        }),
      );
      start = now;
    }, 1000);
    return () => clearInterval(timer);
  }, [area]);
  return (
    <details className="meter-panel">
      <summary>
        Performance ?{" "}
        {rows.length
          ? rows.map((r) => r.fps + " fps").join(" / ")
          : "Waiting for frames"}
      </summary>
      {rows.map((r, i) => (
        <div key={i}>
          {r.engine} ? {r.fps} fps{" "}
          {r.draws !== undefined && (
            <>
              {" "}
              ? {r.draws} draws ? {Number(r.triangles).toLocaleString()}{" "}
              triangles ? {r.textures} textures
            </>
          )}
        </div>
      ))}
      {source && (
        <div>
          Generated source ? {(new Blob([source]).size / 1024).toFixed(1)} KiB
          before bundling
        </div>
      )}
      <div>
        Viewport ? {area.current?.clientWidth || 0}px ?{" "}
        {rows.some((r) => r.engine === "Three.js")
          ? "WebGL 2 required for 3D"
          : "Responsive sizing"}
      </div>
    </details>
  );
}
