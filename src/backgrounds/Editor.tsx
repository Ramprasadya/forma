import { Metrics } from "../studio/Metrics";
import { useEffect, useRef, useState } from "react";
import { X, Maximize, Play, Pause, RotateCcw, Download } from "lucide-react";
import { CopyButton } from "../components/CopyButton";
import { Hero } from "./Hero";
import { example, modes, template } from "./content";
import { source } from "./source";
import type { Options } from "./types";
import type { Backdrop } from "./registry";
export function BackgroundEditor({
  item,
  close,
  withHero,
}: {
  item: Backdrop;
  close: () => void;
  withHero: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null),
    stage = useRef<HTMLDivElement>(null);
  const [options, set] = useState(item.defaults),
    [content, edit] = useState(() => template(modes[+withHero]));
  const [pause, stop] = useState(false),
    [code, show] = useState(false),
    [status, say] = useState("");
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  function patch(change: Partial<Options>) {
    set((o) => ({ ...o, ...change }));
  }
  function slider(
    key: keyof Options,
    label: string,
    max: number,
    step = 0.01,
    min = 0,
  ) {
    return (
      <label>
        {label}
        <output>{options[key]}</output>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={Number(options[key])}
          onChange={(e) => patch({ [key]: +e.target.value })}
        />
      </label>
    );
  }
  function choice(key: "quality" | "overlay" | "direction", choices: string[]) {
    return (
      <label>
        {key[0].toUpperCase() + key.slice(1)}
        <select
          value={options[key]}
          onChange={(e) => patch({ [key]: e.target.value })}
        >
          {choices.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </label>
    );
  }
  const get = () => source(item.id, options);
  function save() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([get()], { type: "text/plain" }));
    a.download = item.id + ".tsx";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  const custom = options.height.endsWith("px");
  return (
    <dialog
      ref={dialog}
      className="editor background-editor"
      aria-label={item.name}
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <section>
        <div className="line">
          <h2>{item.name}</h2>
          <button aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        <div className="workspace">
          <div className="stage">
            <div className="toolbar">
              <button aria-pressed={!code} onClick={() => show(false)}>
                Preview
              </button>
              <button aria-pressed={code} onClick={() => show(true)}>
                Code
              </button>
              <button
                title="Restore defaults"
                onClick={() => {
                  set(item.defaults);
                  edit(template(modes[+withHero]));
                  stop(false);
                }}
              >
                <RotateCcw />
              </button>
              <button title="Download TSX" onClick={save}>
                <Download /> TSX
              </button>
              <CopyButton text={get} />
            </div>
            {code ? (
              <div className="source">
                <h3>React or Next.js</h3>
                <p>
                  Save the wrapper as {item.id}.tsx. Only React is required.
                  Replace the example children with your own content.
                </p>
                <div className="line">
                  <h3>Example</h3>
                  <CopyButton text={() => example(item, content)} />
                </div>
                <pre>{example(item, content)}</pre>
                <h3>Wrapper</h3>
                <pre>{get()}</pre>
              </div>
            ) : (
              <div className="bg-preview" ref={stage}>
                <div
                  className="hero-frame"
                  style={{ height: custom ? options.height : "100%" }}
                >
                  <Hero
                    item={item}
                    options={{ ...options, height: "100%" }}
                    content={content}
                    paused={pause}
                    action={(v) => say("Clicked ?" + v + "?")}
                  />
                </div>
              </div>
            )}
            {!code && (
              <div className="toolbar">
                <button
                  title={pause ? "Play" : "Pause"}
                  onClick={() => stop(!pause)}
                >
                  {pause ? <Play /> : <Pause />}
                </button>
                <button
                  title="Fullscreen"
                  onClick={() => stage.current?.requestFullscreen()}
                >
                  <Maximize />
                </button>
                <Metrics area={stage} source={get()} />
                <small role="status">
                  {status || "Move the pointer over the preview"}
                </small>
              </div>
            )}
          </div>
          <aside>
            <details open>
              <summary>Hero content</summary>
              <label>
                Mode
                <select
                  value={content.mode}
                  onChange={(e) =>
                    edit(
                      e.target.value === modes[4] && content.mode !== modes[0]
                        ? { ...content, mode: modes[4] }
                        : template(e.target.value),
                    )
                  }
                >
                  {modes.map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </select>
              </label>
              {content.mode !== modes[0] && (
                <>
                  {(
                    ["heading", "description", "primary", "secondary"] as const
                  ).map((key, i) => (
                    <label key={key} className="copy-field">
                      {
                        [
                          "Heading",
                          "Description",
                          "Primary button",
                          "Secondary button",
                        ][i]
                      }
                      <input
                        type="text"
                        value={content[key]}
                        onChange={(e) =>
                          edit({ ...content, [key]: e.target.value })
                        }
                      />
                    </label>
                  ))}
                  <label>
                    Alignment
                    <select
                      value={content.align}
                      onChange={(e) =>
                        edit({ ...content, align: e.target.value })
                      }
                    >
                      {["left", "center", "right"].map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </label>
                </>
              )}
            </details>
            <details open>
              <summary>Appearance</summary>
              <label>
                Palette
                <div>
                  {options.colors.map((v, i) => (
                    <input
                      key={i}
                      aria-label={"Color " + (i + 1)}
                      type="color"
                      value={v}
                      onChange={(e) =>
                        patch({
                          colors: options.colors.map((c, j) =>
                            i === j ? e.target.value : c,
                          ),
                        })
                      }
                    />
                  ))}
                </div>
              </label>
              {choice("overlay", ["Transparent", "Dark", "Light"])}
              {slider("opacity", "Opacity", 1)}
              {slider("blur", "Blur", 24, 1)}
              {slider("noise", "Noise", 1)}
              <label>
                Height
                <select
                  value={custom ? "custom" : options.height}
                  onChange={(e) =>
                    patch({
                      height:
                        e.target.value === "custom" ? "520px" : e.target.value,
                    })
                  }
                >
                  <option value="100svh">Viewport</option>
                  <option value="100%">Parent</option>
                  <option value="custom">Custom</option>
                </select>
              </label>
              {custom && (
                <label>
                  Pixels
                  <input
                    type="range"
                    min={180}
                    max={1200}
                    value={parseInt(options.height)}
                    onChange={(e) => patch({ height: e.target.value + "px" })}
                  />
                  {options.height}
                </label>
              )}
            </details>
            <details open>
              <summary>Animation</summary>
              {slider("speed", "Speed", 3, 0.1)}
              {!item.tags.includes("Shaders") &&
                item.id !== "BlackHole" &&
                slider("count", "Density", 200, 5, 15)}
              {choice("direction", ["Horizontal", "Vertical", "Diagonal"])}
              <label>
                Mouse interaction
                <input
                  type="checkbox"
                  checked={options.interactive}
                  onChange={(e) => patch({ interactive: e.target.checked })}
                />
              </label>
              {slider("intensity", "Intensity", 2)}
            </details>
            <details>
              <summary>Performance</summary>
              {choice("quality", ["Auto", "Low", "Medium", "High"])}
              {slider("pixelRatio", "Pixel ratio", 3, 0.25, 0.5)}
              <label>
                Mobile animation
                <input
                  type="checkbox"
                  checked={options.mobile}
                  onChange={(e) => patch({ mobile: e.target.checked })}
                />
              </label>
            </details>
          </aside>
        </div>
      </section>
    </dialog>
  );
}
