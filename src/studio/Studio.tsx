import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Trash2,
  Plus,
  Play,
  Pause,
  Undo2,
  Redo2,
  Link,
  Save,
  Download,
  Monitor,
  Tablet,
  Smartphone,
  Maximize,
  RotateCcw,
} from "lucide-react";
import { backgrounds } from "../backgrounds/registry";
import { catalog } from "../library/catalog";
import { CopyButton } from "../components/CopyButton";
import { Composition } from "./Composition";
import { Metrics } from "./Metrics";
import { useHistory } from "./history";
import { generate } from "./source";
import {
  initialScene,
  restore,
  layer,
  blends,
  cursors,
  buttons,
  presets,
  type SceneConfig,
  type Layer,
} from "./config";
import "./studio.css";

export function Studio({ hero }: { hero: boolean }) {
  const storage = hero ? "forma.hero" : "forma.playground";
  const history = useHistory(() => {
    const snapshot = location.hash.split("?scene=")[1];
    try {
      return snapshot
        ? restore(decodeURIComponent(snapshot), hero)
        : initialScene(hero);
    } catch {
      return initialScene(hero);
    }
  });
  const c = history.value;
  const [index, select] = useState(0),
    [paused, pause] = useState(false),
    [code, show] = useState(false),
    [format, setFormat] = useState("Standalone TSX");
  const [device, resize] = useState(0),
    [message, say] = useState(""),
    [choice, pick] = useState("LightBeams");
  const area = useRef<HTMLDivElement>(null),
    slider = useRef<HTMLInputElement>(null);
  const time = useRef(0);
  const i = Math.min(index, c.layers.length - 1),
    focus = c.layers[i];
  function patch(fields: Partial<SceneConfig>) {
    history.change({ ...c, ...fields });
    say("");
  }
  function change(fields: Partial<Layer>) {
    patch({
      layers: c.layers.map((l, j) => (j === i ? { ...l, ...fields } : l)),
    });
  }
  function shift(to: number) {
    const layers = c.layers.slice();
    layers.splice(i, 1);
    layers.splice(to, 0, focus);
    patch({ layers });
    select(to);
  }
  function seek(t: number) {
    time.current = t;
    if (slider.current) slider.current.value = String(t);
    area.current
      ?.querySelectorAll("canvas")
      .forEach((el) =>
        el.dispatchEvent(new CustomEvent("forma-seek", { detail: t })),
      );
    area.current?.getAnimations({ subtree: true }).forEach((a) => {
      a.currentTime = t * 1000;
    });
  }
  useEffect(() => {
    if (paused) return;
    let last = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      if (!document.hidden && slider.current) {
        time.current += Math.min(0.25, (now - last) / 1000);
        if (time.current >= 30) seek(0);
        slider.current.value = String(time.current);
      }
      last = now;
    }, 80);
    return () => clearInterval(timer);
  }, [paused]);
  const source = () => generate(c, format);
  const fileName = hero ? "AnimatedHero" : "Composition";
  function save() {
    try {
      localStorage.setItem(storage, JSON.stringify(c));
      say("Saved on this device");
    } catch {
      say("Local storage unavailable");
    }
  }
  function load() {
    try {
      const data = localStorage.getItem(storage);
      if (data) history.change(restore(data, hero));
      say(data ? "Saved design restored" : "No saved design yet");
    } catch {
      say("Storage unavailable");
    }
  }
  async function share() {
    const url =
      location.href.split("#")[0] +
      "#" +
      (hero ? "hero-builder" : "playground") +
      "?scene=" +
      encodeURIComponent(JSON.stringify(c));
    try {
      await navigator.clipboard.writeText(url);
      say("Share link copied");
    } catch {
      prompt("Copy share link", url);
    }
  }
  function download() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([source()], { type: "text/plain" }));
    a.download = fileName + (format === "React JSX" ? ".jsx" : ".tsx");
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  function range(
    label: string,
    value: number,
    apply: (n: number) => void,
    max = 1,
    min = 0,
    step = 0.01,
  ) {
    return (
      <label>
        {label}
        <output>{value}</output>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => apply(+e.target.value)}
        />
      </label>
    );
  }
  function option(
    label: string,
    value: string,
    choices: readonly string[],
    apply: (v: string) => void,
  ) {
    return (
      <label>
        {label}
        <select value={value} onChange={(e) => apply(e.target.value)}>
          {choices.map((n) => (
            <option key={n} value={n}>
              {n || "None"}
            </option>
          ))}
        </select>
      </label>
    );
  }
  return (
    <div className="workbench">
      <div className="studio-bar">
        <h1>
          {hero ? "Hero Builder" : "Playground"}
          <em>.</em>
        </h1>
        <button title="Undo" disabled={!history.canUndo} onClick={history.undo}>
          <Undo2 />
        </button>
        <button title="Redo" disabled={!history.canRedo} onClick={history.redo}>
          <Redo2 />
        </button>
        <button onClick={save}>
          <Save />
          Save
        </button>
        <button onClick={load}>Restore</button>
        <button onClick={share}>
          <Link /> Share
        </button>
        <CopyButton text={source} />
      </div>
      <div className="studio-grid">
        <div className="studio-left">
          <div className="studio-bar">
            {[0, 768, 375].map((width, j) => (
              <button
                key={width}
                title={["Fluid", "Tablet ? 768 px", "Phone ? 375 px"][j]}
                aria-pressed={device === width}
                onClick={() => resize(width)}
              >
                {
                  [
                    <Monitor key={0} />,
                    <Tablet key={1} />,
                    <Smartphone key={2} />,
                  ][j]
                }
              </button>
            ))}
            <button
              title="Fullscreen preview"
              onClick={() => area.current?.requestFullscreen()}
            >
              <Maximize />
            </button>
            <button aria-pressed={!code} onClick={() => show(false)}>
              Preview
            </button>
            <button aria-pressed={code} onClick={() => show(true)}>
              Code
            </button>
          </div>
          <div hidden={code} className="work-preview">
            <div ref={area} style={{ width: device || "100%", margin: "auto" }}>
              <div
                onClick={(e) => {
                  if ((e.target as HTMLElement).closest("a")) {
                    e.preventDefault();
                    say("Preview link ? " + c.href);
                  }
                }}
              >
                <Composition config={c} paused={paused || code} />
              </div>
            </div>
          </div>
          {!code && (
            <>
              <div className="studio-bar timeline">
                <button
                  title={paused ? "Play" : "Pause"}
                  onClick={() => pause(!paused)}
                >
                  {paused ? <Play /> : <Pause />}
                </button>
                <button title="Restart" onClick={() => seek(0)}>
                  <RotateCcw />
                </button>
                <input
                  aria-label="Seek in seconds"
                  ref={slider}
                  type="range"
                  min={0}
                  max={30}
                  step={0.01}
                  defaultValue={0}
                  onChange={(e) => {
                    pause(true);
                    seek(+e.target.value);
                  }}
                />
                30s
              </div>
              <Metrics area={area} source={generate(c, "Standalone TSX")} />
            </>
          )}
          {code && (
            <>
              <div className="studio-bar">
                {option(
                  "Format",
                  format,
                  ["Standalone TSX", "React JSX", "Next.js", "Tailwind"],
                  setFormat,
                )}
                <button onClick={download}>
                  <Download />
                  Download
                </button>
              </div>
              <p>
                {format === "Standalone TSX"
                  ? c.model
                    ? "React + Three.js. Install three and @types/three."
                    : "React only. No animation packages required."
                  : "Uses the local forma-3d-components package. Run npm run library to build it."}
              </p>
              <pre>{source()}</pre>
            </>
          )}
          <small role="status">{message}</small>
        </div>
        <aside>
          <details open>
            <summary>Layers ? {c.layers.length}/5</summary>
            <div className="layer-add">
              <select
                aria-label="New background"
                value={choice}
                onChange={(e) => pick(e.target.value)}
              >
                {backgrounds.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
              <button
                title="Add layer"
                disabled={c.layers.length >= 5}
                onClick={() => {
                  select(c.layers.length);
                  patch({
                    layers: [
                      ...c.layers,
                      { ...layer(choice), opacity: 0.6, blend: "screen" },
                    ],
                  });
                }}
              >
                <Plus />
                Add
              </button>
            </div>
            {c.layers.map((l, j) => (
              <button
                key={j}
                className="layer-name"
                aria-pressed={i === j}
                onClick={() => select(j)}
              >
                <i
                  style={{
                    background:
                      "linear-gradient(135deg," + l.colors.join(",") + ")",
                  }}
                />
                {backgrounds.find((b) => b.id === l.id)?.name}
              </button>
            ))}
            {focus && (
              <>
                <div className="studio-bar">
                  <button
                    title="Move up"
                    disabled={!i}
                    onClick={() => shift(i - 1)}
                  >
                    <ArrowUp />
                  </button>
                  <button
                    title="Move down"
                    disabled={i === c.layers.length - 1}
                    onClick={() => shift(i + 1)}
                  >
                    <ArrowDown />
                  </button>
                  <button
                    title="Remove layer"
                    onClick={() =>
                      patch({ layers: c.layers.filter((_, j) => j !== i) })
                    }
                  >
                    <Trash2 />
                  </button>
                </div>
                <label>
                  Colors
                  <div>
                    {focus.colors.map((v, j) => (
                      <input
                        key={j}
                        type="color"
                        aria-label={"Stop " + (j + 1)}
                        value={v}
                        onChange={(e) =>
                          change({
                            colors: focus.colors.map((n, k) =>
                              k === j ? e.target.value : n,
                            ),
                          })
                        }
                      />
                    ))}
                  </div>
                </label>
                {option("Blend", focus.blend, blends, (v) =>
                  change({ blend: v as Layer["blend"] }),
                )}
                {range("Opacity", focus.opacity, (opacity) =>
                  change({ opacity }),
                )}
                {range(
                  "Speed",
                  focus.speed,
                  (speed) => change({ speed }),
                  3,
                  0,
                  0.1,
                )}
                {range("Noise", focus.noise, (noise) => change({ noise }))}
              </>
            )}
          </details>
          <details open={hero}>
            <summary>Hero content</summary>
            {(["heading", "description", "cta", "href"] as const).map(
              (key, j) => (
                <label className="field" key={key}>
                  {["Heading", "Description", "Button label", "Button URL"][j]}
                  <input
                    maxLength={500}
                    type="text"
                    value={c[key]}
                    onChange={(e) => patch({ [key]: e.target.value })}
                  />
                </label>
              ),
            )}
            {option("Animation", c.preset, presets, (preset) =>
              patch({ preset }),
            )}
            {option("Button", c.button, buttons, (button) => patch({ button }))}
            {option(
              "Alignment",
              c.align,
              ["left", "center", "right"],
              (align) => patch({ align }),
            )}
            <label>
              Text
              <input
                type="color"
                value={c.color}
                onChange={(e) => patch({ color: e.target.value })}
              />
            </label>
            <label>
              Accent
              <input
                type="color"
                value={c.accent}
                onChange={(e) => patch({ accent: e.target.value })}
              />
            </label>
          </details>
          <details open>
            <summary>Scene</summary>
            {option("Cursor", c.cursor, cursors, (cursor) => patch({ cursor }))}
            {option(
              "3D element",
              c.model,
              ["", ...catalog.map((i) => i.id)],
              (model) => patch({ model }),
            )}
            {c.model && (
              <>
                <label>
                  Auto rotate
                  <input
                    type="checkbox"
                    checked={c.rotate}
                    onChange={(e) => patch({ rotate: e.target.checked })}
                  />
                </label>
                {range(
                  "3D scale",
                  c.size,
                  (size) => patch({ size }),
                  1.5,
                  0.3,
                  0.05,
                )}
              </>
            )}
            {range("Motion", c.speed, (speed) => patch({ speed }), 3, 0.1, 0.1)}
            {range(
              "Height",
              c.height,
              (height) => patch({ height }),
              960,
              280,
              10,
            )}
          </details>
        </aside>
      </div>
    </div>
  );
}
