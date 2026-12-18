import { useState, type ComponentType } from "react";
import { CopyButton } from "./CopyButton";
import { Bookmark } from "lucide-react";
const data = [
  ["Text Animations", "SplitText", "Design"],
  ["Text Animations", "Typewriter", "Hello, React."],
  ["Text Animations", "Scramble", "INTERACT"],
  ["Cursor Effects", "ParticleTrail", "Move here"],
  ["Cursor Effects", "LiquidCursor", "Liquid"],
  ["Cards", "TiltCard", "Studio Pass"],
  ["Cards", "SpotlightCard", "Lumina"],
  ["Buttons", "MagneticButton", "Explore ?"],
  ["Buttons", "LiquidButton", "Continue"],
  ["Scroll Effects", "Parallax", "Scroll ?"],
  ["Transitions", "Curtain", "Switch view"],
  ["Navigation", "FloatingDock", "Projects"],
  ["Data Visualization", "ActivityChart", "Activity"],
  ["Physics", "SpringPad", "Release"],
  ["Image Effects", "ChromaticSplit", "Sunset"],
  ["Image Effects", "LensZoom", "Mountains"],
];
type Props = { color: string; speed: number; text: string; image?: string };
const modules = import.meta.glob<{
  default: ComponentType<Props>;
  css: string;
}>("../effects/*.tsx", { eager: true });
const sources = import.meta.glob<string>("../effects/*.tsx", {
  query: "?raw",
  import: "default",
  eager: true,
});
function Tile({
  entry,
  saved,
  toggle,
}: {
  entry: string[];
  saved: boolean;
  toggle: () => void;
}) {
  const [group, id, label] = entry,
    path = "../effects/" + id + ".tsx";
  const [color, paint] = useState("#bcfa69"),
    [text, edit] = useState(label),
    [speed, set] = useState(1),
    [image, load] = useState<string>();
  const { default: Effect, css } = modules[path];
  function source() {
    return (
      sources[path].replace("export default function", "function") +
      "\nexport default function Example(){return <" +
      id +
      " {..." +
      JSON.stringify({ text, color, speed, image }) +
      "}/>}"
    );
  }
  return (
    <article className="tile">
      <Effect color={color} text={text} speed={speed} image={image} />
      <button
        className="save"
        aria-pressed={saved}
        onClick={toggle}
        aria-label={"Favorite " + id}
      >
        <Bookmark fill={saved ? "currentColor" : "none"} />
      </button>
      <div className="caption">
        <strong>{id.replace(/([a-z])([A-Z])/g, "$1 $2")}</strong>
        <CopyButton text={source} />
      </div>
      <details>
        <summary>Customize</summary>
        <label>
          Text
          <input value={text} onChange={(e) => edit(e.target.value)} />
        </label>
        <label>
          Color
          <input
            type="color"
            value={color}
            onChange={(e) => paint(e.target.value)}
          />
        </label>
        <label>
          Speed
          <input
            type="range"
            value={speed}
            min=".2"
            max="3"
            step=".1"
            onChange={(e) => set(+e.target.value)}
          />
        </label>
        {group === "Image Effects" && (
          <input
            aria-label="Choose an image"
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                const reader = new FileReader();
                reader.onload = () => load(String(reader.result));
                reader.readAsDataURL(file);
              }
            }}
          />
        )}
        <CopyButton label="Copy CSS" text={() => css} />
      </details>
    </article>
  );
}
export function EffectGallery({
  group,
  saved,
  toggle,
  query,
}: {
  group: string;
  saved: string[];
  toggle: (id: string) => void;
  query: string;
}) {
  const entries = data.filter(
    ([type, id]) =>
      (group === "Favorites" ? saved.includes(id) : type === group) &&
      id.toLowerCase().includes(query.toLowerCase().replaceAll(" ", "")),
  );
  if (!entries.length)
    return group === "Favorites" ||
      group === "Loaders" ||
      group === "Text Animations" ? null : (
      <p>No matching effects.</p>
    );
  return (
    <>
      <h2>{group === "Favorites" ? "UI effects" : group}</h2>
      <div className="grid">
        {entries.map((entry) => (
          <Tile
            key={entry[1]}
            entry={entry}
            saved={saved.includes(entry[1])}
            toggle={() => toggle(entry[1])}
          />
        ))}
      </div>
    </>
  );
}
