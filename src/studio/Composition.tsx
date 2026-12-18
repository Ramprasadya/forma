import { lazy, Suspense } from "react";
import { Scene } from "./Scene";
import { Hero } from "../backgrounds/Hero";
import { template, modes } from "../backgrounds/content";
import { backgrounds } from "../backgrounds/registry";
import { modelOptions, type SceneConfig } from "./config";
const Live = lazy(() => import("../components/Live"));
export function Composition({
  config,
  paused = false,
}: {
  config: SceneConfig;
  paused?: boolean;
}) {
  const model = modelOptions(config);
  const layers = config.layers.map((layer, i) => {
    const item = backgrounds.find((b) => b.id === layer.id)!;
    return (
      <Hero
        item={item}
        key={layer.id + i}
        content={template(modes[0])}
        paused={paused}
        options={{ ...item.defaults, ...layer, height: "100%" }}
      />
    );
  });
  return (
    <Scene
      config={config}
      layers={layers}
      paused={paused}
      model={
        model ? (
          <Suspense
            fallback={
              <img
                style={{ width: "100%", height: "100%", objectFit: "contain" }}
                src={model.item.image}
                alt=""
              />
            }
          >
            <Live
              item={model.item}
              options={{ ...model.options, playing: !paused }}
            />
          </Suspense>
        ) : null
      }
    />
  );
}
