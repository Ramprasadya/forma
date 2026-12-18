import { Bookmark } from "lucide-react";
import { CopyButton } from "./CopyButton";
const examples = [
  [
    "Text Effects",
    "Spectrum",
    "Forma",
    "font:bold 54px system-ui;letter-spacing:-3px;background:linear-gradient(105deg,#bcfa69,#58e7f6,#ad86ff,#bcfa69);background-size:250%;color:transparent;background-clip:text",
    "to{background-position:250%}",
  ],
  [
    "Text Effects",
    "Outline",
    "Explore",
    "font:800 50px system-ui;color:transparent;-webkit-text-stroke:1px #bcfa69",
    "50%{color:#bcfa69;text-shadow:0 0 30px #bcfa6955}",
  ],
  [
    "Text Effects",
    "Tracking",
    "STUDIO",
    "font:bold 32px monospace;color:#b2d9ff",
    "50%{letter-spacing:.32em}",
  ],
  [
    "Loaders",
    "Orbit",
    "",
    "width:48px;height:48px;border:3px solid #fff2;border-top-color:#bcfa69;border-radius:50%;animation-duration:.9s",
    "to{transform:rotate(360deg)}",
  ],
  [
    "Loaders",
    "Echo",
    "",
    "width:44px;height:44px;border:3px solid #b993ff;border-radius:50%",
    "from{transform:scale(.2)}to{opacity:0;transform:scale(1.8)}",
  ],
  [
    "Loaders",
    "Pulse",
    "",
    "width:16px;height:16px;background:#81deff;border-radius:50%;box-shadow:26px 0 currentColor,-26px 0 currentColor;color:#81deff",
    "50%{transform:scale(.65);box-shadow:34px 0 #81deff77,-34px 0 #81deff77}",
  ],
];
export function Extras({
  tab,
  saved,
  toggle,
  query,
}: {
  tab: string;
  saved: string[];
  toggle: (s: string) => void;
  query: string;
}) {
  const favorites = tab === "Favorites";
  const matches = examples.filter(
    ([category, name]) =>
      (favorites ? saved.includes("css-" + name) : category === tab) &&
      name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  if (favorites && !matches.length) return null;
  return (
    <>
      <h2 style={{ margin: "22px 0" }}>{favorites ? "CSS effects" : tab}</h2>
      <div className="grid">
        {matches.map(([category, name, content, style, frames]) => {
          const id = "css-" + name;
          const css =
            "." +
            id +
            "{display:inline-block;animation:" +
            id +
            " 2.5s linear infinite;" +
            style +
            "}@keyframes " +
            id +
            "{" +
            frames +
            "}@media(prefers-reduced-motion:reduce){." +
            id +
            "{animation:none}}";
          return (
            <article key={id}>
              <style>{css}</style>
              <div className="art">
                <span className={id}>{content}</span>
              </div>
              <button
                className="save"
                aria-label={"Bookmark " + name}
                aria-pressed={saved.includes(id)}
                onClick={() => toggle(id)}
              >
                <Bookmark />
              </button>
              <div className="caption">
                <strong>{name}</strong>
                <CopyButton
                  text={() =>
                    "<style>" +
                    css +
                    '</style>\n<span class="' +
                    id +
                    '"' +
                    (category === "Loaders"
                      ? ' role="status" aria-label="Loading"'
                      : "") +
                    ">" +
                    content +
                    "</span>"
                  }
                />
              </div>
            </article>
          );
        })}
      </div>
      {!matches.length && <div className="empty">No matching effects.</div>}
    </>
  );
}
