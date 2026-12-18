import { Metrics } from "../studio/Metrics";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import {
  X,
  Download,
  Play,
  Pause,
  RotateCcw,
  Maximize,
  Sun,
  Link,
} from "lucide-react";
import type { Entry } from "../library/catalog";
import type { Format } from "../library/assemble";
import { readOptions, type Settings } from "../library/settings";
import { stage } from "../library/finishes";
import { Controls } from "./Controls";
import { CopyButton } from "./CopyButton";
import type { Handle } from "./Live";
const Live = lazy(() => import("./Live"));
function save(name: string, data: Blob | string) {
  const a = document.createElement("a");
  a.download = name;
  a.href = typeof data === "string" ? data : URL.createObjectURL(data);
  a.click();
  if (typeof data !== "string")
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function shared(item: Entry) {
  try {
    return readOptions(
      item.defaults,
      JSON.parse(
        new URLSearchParams(location.hash.slice(1)).get("settings") ?? "null",
      ),
    );
  } catch {
    return item.defaults;
  }
}
export function Inspector({
  item,
  close,
}: {
  item: Entry | null;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      className={item ? "editor" : ""}
      ref={ref}
      aria-label={item?.name ?? "Documentation"}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <section>
        <div className="line">
          <h2>{item?.name ?? "Getting started"}</h2>
          <button aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {item ? (
          <Studio item={item} />
        ) : (
          <>
            <p>
              Open a design, edit the controls and select Code. Choose your
              framework, install the listed packages and save the component
              beside your page. Give its parent a height of at least 320px.
            </p>
            <h3>Interaction</h3>
            <p>
              Drag to orbit, scroll over the canvas to zoom and double-click to
              reset. Scroll animation follows the page in your app. Reduced
              motion starts paused.
            </p>
            <h3>Quick copy</h3>
            <p>Gallery cards copy React TypeScript client components.</p>
            <pre>npm install three && npm install -D @types/three</pre>
          </>
        )}
      </section>
    </dialog>
  );
}
function Studio({ item }: { item: Entry }) {
  const [o, set] = useState(() => ({
    ...shared(item),
    ...(matchMedia("(prefers-reduced-motion: reduce)").matches
      ? { playing: false }
      : {}),
  }));
  const [format, choose] = useState<Format>("React"),
    [js, language] = useState(false),
    [code, show] = useState(false),
    [light, theme] = useState(false),
    [notice, message] = useState("");
  const api = useRef<Handle | null>(null),
    screen = useRef<HTMLDivElement>(null);
  const change = (patch: Partial<Settings>) =>
    set((prev) => ({ ...prev, ...patch }));
  const source = () => item.code(o, format, js);
  const extension = (js ? "js" : "ts") + (format === "Vanilla" ? "" : "x");
  const install =
    "npm install three" +
    (format === "React Three Fiber" ? " @react-three/fiber" : "") +
    (js ? "" : " && npm install -D @types/three");
  const usage =
    "import " +
    item.id +
    ' from "./' +
    item.id +
    '";\n\n' +
    (format === "Vanilla"
      ? "const app = " +
        item.id +
        '(document.getElementById("scene")' +
        (js ? "" : "!") +
        ");\n// On unmount, call app.dispose()"
      : "export default function Example() {\n  return <div style={{height:400}}><" +
        item.id +
        " /></div>\n}");
  async function glb() {
    if (!api.current) return;
    try {
      const { GLTFExporter } =
        await import("three/examples/jsm/exporters/GLTFExporter.js");
      const clone = api.current.root.clone();
      const T = await import("three");
      const material = new T.MeshStandardMaterial({
        color: o.color,
        metalness: o.metalness,
        roughness: o.roughness,
      });
      clone.traverse((m) => {
        if (m instanceof T.Points) m.visible = false;
        if (m instanceof T.Mesh) m.material = material;
      });
      const cloud =
        item.id === "ParticleGalaxy"
          ? new T.PointsMaterial({ color: o.color })
          : null;
      if (cloud) {
        const group = clone.children[0];
        const mesh = group.children[0] as import("three").Mesh;
        const stars = new T.Points(mesh.geometry, cloud);
        stars.position.copy(mesh.position);
        stars.scale.copy(mesh.scale);
        stars.quaternion.copy(mesh.quaternion);
        group.remove(mesh);
        group.add(stars);
      }
      const buffer = (await new GLTFExporter().parseAsync(clone, {
        binary: true,
      })) as ArrayBuffer;
      save(item.id + ".glb", new Blob([buffer]));
      material.dispose();
      cloud?.dispose();
    } catch {
      message("GLB export unavailable for this scene.");
    }
  }
  const link = () =>
    location.href.split("#")[0] +
    "#" +
    new URLSearchParams({ design: item.id, settings: JSON.stringify(o) });
  return (
    <>
      <div className="workspace">
        <div className="stage" ref={screen}>
          <div className="toolbar">
            <button aria-pressed={!code} onClick={() => show(false)}>
              Preview
            </button>
            <button aria-pressed={code} onClick={() => show(true)}>
              Code
            </button>
            <button
              title="Copy share link"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(link());
                  message("Share link copied");
                } catch {
                  prompt("Share link", link());
                }
              }}
            >
              <Link />
            </button>
            <button title="Toggle backdrop" onClick={() => theme(!light)}>
              <Sun />
            </button>
            <button
              title="Fullscreen"
              onClick={() =>
                document.fullscreenElement
                  ? document.exitFullscreen()
                  : screen.current?.requestFullscreen()
              }
            >
              <Maximize />
            </button>
            <CopyButton text={source} />
          </div>
          <div
            hidden={code}
            className="canvasWrap"
            style={{ background: light ? "#eeeef3" : stage(item.colors) }}
          >
            <Suspense fallback={<img src={item.image} alt={item.name} />}>
              <Live item={item} options={o} apiRef={api} />
            </Suspense>
          </div>
          {code && (
            <div className="source">
              <div className="toolbar">
                <select
                  value={format}
                  onChange={(e) => choose(e.target.value as Format)}
                >
                  {["React", "React Three Fiber", "Next.js", "Vanilla"].map(
                    (f) => (
                      <option key={f}>{f}</option>
                    ),
                  )}
                </select>
                <select
                  value={js ? "JS" : "TS"}
                  onChange={(e) => language(e.target.value === "JS")}
                >
                  <option>TS</option>
                  <option>JS</option>
                </select>
                <button
                  onClick={() =>
                    save(item.id + "." + extension, new Blob([source()]))
                  }
                >
                  <Download /> {item.id}.{extension}
                </button>
              </div>
              <h3>Install</h3>
              <pre>{install}</pre>
              <h3>Usage</h3>
              <pre>{usage}</pre>
              <h3>Component</h3>
              <pre>{source()}</pre>
            </div>
          )}
          <div className="toolbar">
            <button
              title={o.playing ? "Pause" : "Play"}
              onClick={() => change({ playing: !o.playing })}
            >
              {o.playing ? <Pause /> : <Play />}
            </button>
            <button
              title="Reset motion and camera"
              onClick={() => api.current?.reset()}
            >
              <RotateCcw />
            </button>
            <button
              onClick={() => {
                set(item.defaults);
                api.current?.reset();
              }}
            >
              Defaults
            </button>
            <button
              onClick={() =>
                api.current
                  ? save(item.id + ".png", api.current.snapshot())
                  : message("PNG needs WebGL")
              }
            >
              PNG
            </button>
            <button title="Static mesh with standard material" onClick={glb}>
              GLB
            </button>
            <button
              onClick={() =>
                save(
                  item.id + ".json",
                  new Blob([
                    JSON.stringify({ design: item.id, ...o }, null, 2),
                  ]),
                )
              }
            >
              JSON
            </button>
          </div>
          {!code && <Metrics area={screen} source={source()} />}
          <small role="status">
            {notice ||
              (o.interactive && o.animation === "Signature" && item.hint) ||
              "Drag to orbit · Double-click to reset · GLB saves a static mesh"}
          </small>
        </div>
        <Controls item={item} o={o} change={change} />
      </div>
    </>
  );
}
