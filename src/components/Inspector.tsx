import { finishes, stage } from "../library/finishes";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { X, Download } from "lucide-react";
import type { Entry } from "../library/catalog";
import { CopyButton } from "./CopyButton";
const Live = lazy(() => import("./Live"));
const install = "npm install three && npm install -D @types/three";
export function Inspector({
  item,
  close,
}: {
  item: Entry | null;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [colors, setColors] = useState(item?.colors ?? "");
  const source = () => item?.code().replace(item.colors, colors) ?? "";
  const [code, show] = useState(false);
  useEffect(() => {
    const node = ref.current!;
    node.showModal();
    return () => node.close();
  }, []);
  const id = item?.id ?? "PrismKnot";
  const usage = `import ${id} from "./${id}";\n\nexport default function Example() {\n  return (\n    <div style={{ height: 360 }}>\n      <${id} spin={true} />\n    </div>\n  );\n}`;
  function download() {
    if (!item) return;
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([source()], { type: "text/plain" }),
    );
    link.download = id + ".tsx";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
  return (
    <dialog
      aria-labelledby="heading"
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <section>
        <div className="line">
          <h2 id="heading">{item?.name ?? "Getting started"}</h2>
          <button aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {item && (
          <>
            <div className="line">
              <div className="choices">
                <button aria-pressed={!code} onClick={() => show(false)}>
                  Preview
                </button>
                <button aria-pressed={code} onClick={() => show(true)}>
                  Source
                </button>
              </div>
              <button onClick={download}>
                <Download /> .tsx
              </button>
              <CopyButton text={source} />
            </div>
            {code ? (
              <pre className="live">{source()}</pre>
            ) : (
              <div className="live" style={{ background: stage(colors) }}>
                <Suspense fallback={<img src={item.image} alt={item.name} />}>
                  <Live item={item} colors={colors} />
                </Suspense>
              </div>
            )}
            <div className="finishes" aria-label="Surface finish" role="group">
              {[{ name: "Original", colors: item.colors }, ...finishes].map(
                (option) => (
                  <button
                    key={option.name}
                    aria-pressed={colors === option.colors}
                    onClick={() => setColors(option.colors)}
                  >
                    <span
                      style={{
                        background:
                          "linear-gradient(140deg," +
                          option.colors
                            .split(" ")
                            .map((c) => "#" + c)
                            .join(",") +
                          ")",
                      }}
                    />
                    {option.name}
                  </button>
                ),
              )}
            </div>
          </>
        )}
        <h3>1. Install dependencies</h3>
        <p>Use a React + TypeScript project with WebGL 2 support.</p>
        <div className="snippet">
          <pre>{install}</pre>
          <CopyButton label="Copy" text={() => install} />
        </div>
        <h3>2. Save the component</h3>
        <p>
          Copy {item ? item.name : "a design"} from the library into{" "}
          <code>{id}.tsx</code> next to your page. All geometry and materials
          are included.
        </p>
        <h3>3. Render it on your page</h3>
        <p>
          Drag to rotate. Set <code>spin</code> to false to stop automatic
          rotation. Edit <code>palette</code> to change the colors.
        </p>
        <div className="snippet">
          <pre>{usage}</pre>
          <CopyButton label="Copy" text={() => usage} />
        </div>
      </section>
    </dialog>
  );
}
