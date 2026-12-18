import { modes, type Content } from "./content";
import { Surface } from "./Surface";
import type { Options, Renderer } from "./types";
import type { Backdrop } from "./registry";
const renderers = import.meta.glob<Renderer>("./effects/*.ts", {
  eager: true,
  import: "renderer",
});
export function Hero({
  item,
  options,
  content,
  paused,
  fps,
  action,
}: {
  item: Backdrop;
  options: Options;
  content: Content;
  paused: boolean;
  fps?: (n: number) => void;
  action?: (label: string) => void;
}) {
  return (
    <Surface
      renderer={renderers["./effects/" + item.id + ".ts"]}
      defaults={options}
      paused={paused}
      onPerformance={fps}
    >
      {content.mode !== modes[0] && (
        <div
          className={
            "hero-type " +
            content.align +
            (options.overlay === "Light" ? " ink" : "")
          }
        >
          <strong>{content.heading}</strong>
          <p>{content.description}</p>
          <div>
            {[content.primary, content.secondary].map(
              (label, i) =>
                label && (
                  <button key={i} onClick={() => action?.(label)}>
                    {label}
                  </button>
                ),
            )}
          </div>
        </div>
      )}
    </Surface>
  );
}
