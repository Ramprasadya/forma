import { useEffect, useRef, useState } from "react";
import {
  Bookmark,
  Search,
  LayoutGrid,
  Grid3X3,
  ChevronDown,
  X,
} from "lucide-react";
import { catalog, categories, type Entry } from "./library/catalog";
import { Inspector } from "./components/Inspector";
import { Card } from "./components/Card";
import "./App.css";
import { Studio } from "./studio/Studio";
import { Composition } from "./studio/Composition";
import { initialScene } from "./studio/config";
import "./shell.css";
import { Gallery } from "./backgrounds/Gallery";
import { EffectGallery } from "./components/EffectGallery";
import { Extras } from "./components/Extras";
const sections = [
  "Home",
  "Components",
  "Backgrounds",
  "Playground",
  "Hero Builder",
  "Documentation",
  "Favorites",
];
const groups = [
  "3D Elements",
  "Text Animations",
  "Cursor Effects",
  "Image Effects",
  "Scroll Effects",
  "Cards",
  "Buttons",
  "Loaders",
  "Transitions",
  "Navigation",
  "Data Visualization",
  "Shaders",
  "Physics",
  "Hero Sections",
];
const slug = (s: string) => s.toLowerCase().replaceAll(" ", "-");
const current = () =>
  sections.find((s) => slug(s) === location.hash.slice(1).split("?")[0]) ??
  (location.hash.startsWith("#design=") ? "Components" : "Home");
const key = "forma.saved";
function readSaved(): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}
export default function App() {
  const [saved, setSaved] = useState(readSaved),
    [tab, setTab] = useState(current);
  const [group, setGroup] = useState(groups[0]);
  const browse = tab === "Components";
  useEffect(() => {
    const sync = () => setTab(current());
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  const onlySaved = tab === "Favorites",
    gallery = tab === "Backgrounds";
  const updateTab = (name: string) => {
    setTab(name);
    history.pushState(
      null,
      "",
      location.pathname + location.search + ("#" + slug(name)),
    );
    navigate();
  };
  const [category, select] = useState(categories[0]),
    [search, query] = useState(""),
    [compact, density] = useState(false),
    [sort, order] = useState("Featured");
  const [modal, open] = useState<Entry | null | undefined>(() =>
    catalog.find(
      (i) => i.id === new URLSearchParams(location.hash.slice(1)).get("design"),
    ),
  );
  const [active, setActive] = useState(""),
    [paused, pause] = useState(false),
    [finish, setFinish] = useState(""),
    [motion, setMotion] = useState("");
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        e.key === "/" &&
        !document.querySelector("dialog[open]") &&
        modal === undefined &&
        document.activeElement !== input.current
      ) {
        e.preventDefault();
        input.current?.focus();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [modal]);
  function toggle(id: string) {
    const next = saved.includes(id)
      ? saved.filter((s) => s !== id)
      : [...saved, id];
    setSaved(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* Private storage may be unavailable. */
    }
  }
  function navigate() {
    setFinish("");
    setMotion("");
    query("");
    select(categories[0]);
  }
  const results = catalog.filter(
    (item) =>
      (!motion || motion === item.signature) &&
      (!finish || finish === item.finish) &&
      (!onlySaved || saved.includes(item.id)) &&
      (category === categories[0] || category === item.category) &&
      [item.name, item.id, item.finish, item.category, item.signature]
        .join(" ")
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  if (sort !== "Featured")
    results.sort(
      (a, b) => a.name.localeCompare(b.name) * (sort === "Name A–Z" ? 1 : -1),
    );
  return (
    <>
      <header>
        <nav>
          <button className="brand" onClick={() => updateTab(sections[0])}>
            <img src="/mark.svg" alt="" />
            Forma
          </button>
          <div className="tabs">
            {sections.map((name) => (
              <button
                key={name}
                className="tab"
                aria-pressed={tab === name}
                onClick={() => updateTab(name)}
              >
                {name === "Favorites" && <Bookmark />}
                {name}
                {name === "Favorites" && saved.length ? " " + saved.length : ""}
              </button>
            ))}
          </div>
          {(gallery || browse || onlySaved) && (
            <label className="search">
              <Search />
              <input
                ref={input}
                aria-label="Search designs"
                placeholder="Search designs..."
                value={search}
                onChange={(e) => query(e.target.value)}
              />
              {search ? (
                <button aria-label="Clear search" onClick={() => query("")}>
                  <X />
                </button>
              ) : (
                <kbd>/</kbd>
              )}
            </label>
          )}
        </nav>
      </header>
      <main className={browse ? "components-page" : ""}>
        {tab === "Home" && (
          <div className="landing">
            <div className="mast">
              <Composition
                config={{
                  ...initialScene(true),
                  heading: "Motion for React.",
                  description:
                    "Layer animated backgrounds, interactive 3D and typography. Take the React code with you.",
                  cta: "Explore components  ?",
                  href: "#components",
                  button: "Solid",
                  preset: "Pulse",
                }}
              />
            </div>
            <div className="jump">
              {[
                [
                  "Components",
                  "22 interactive 3D designs",
                  "Browse controls, cards, text and more.",
                ],
                [
                  "Backgrounds",
                  "15 animated backgrounds",
                  "Try a live hero preview.",
                ],
                [
                  "Playground",
                  "Mix your own scene",
                  "Stack layers and tune their motion.",
                ],
                [
                  "Hero Builder",
                  "From headline to code",
                  "Design a complete React hero.",
                ],
              ].map(([page, title, desc]) => (
                <button key={page} onClick={() => updateTab(page)}>
                  <small>{page} ?</small>
                  <strong>{title}</strong>
                  <span>{desc}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        {(tab === "Hero Builder" || tab === "Playground") && (
          <Studio key={tab} hero={tab === "Hero Builder"} />
        )}
        {tab === "Documentation" && (
          <div className="guide">
            <h1>
              Using Forma<em>.</em>
            </h1>
            <h2>Use a component</h2>
            <p>
              Open Components or Backgrounds and copy a TSX file. Backgrounds
              only require React. For 3D, install Three.js and use a container
              with a defined height. Choose Code in a 3D preview for JavaScript,
              Next.js, Three.js or React Three Fiber.
            </p>
            <pre>npm install three && npm install -D @types/three</pre>
            <h2>Build a scene</h2>
            <p>
              Playground starts with two layers. Add up to five, select one to
              edit its palette, and move it down the list to paint it over
              previous layers. Use Hero Builder to add text and a clickable
              link. Save keeps one configuration per tool in this browser. Share
              copies the settings into a URL.
            </p>
            <h2>Export</h2>
            <p>
              Standalone TSX embeds the selected effects. Package examples use
              the local build. Run the first command in Forma and install the
              resulting file in your project.
            </p>
            <pre>
              {"npm run library\\nnpm install ./forma-3d-components-0.3.0.tgz".replace(
                "\\n",
                "\n",
              )}
            </pre>
            <h2>Performance</h2>
            <p>
              Frame rates count renders per second. Three.js reports draw calls,
              triangles and textures. Source size is measured before bundling.
              Mobile performance depends on the device and scene.
            </p>
          </div>
        )}
        {browse && (
          <aside className="side">
            <b>Components</b>
            {groups.map((g) => (
              <button
                key={g}
                aria-pressed={group === g}
                onClick={() => {
                  if (g === "Hero Sections") {
                    updateTab("Hero Builder");
                    return;
                  }
                  setGroup(g);
                  navigate();
                }}
              >
                {g}
              </button>
            ))}
          </aside>
        )}
        <div className="collection">
          {((browse && group === groups[0]) || onlySaved) && (
            <>
              <h1>
                {onlySaved ? "Favorites" : "3D Elements"}
                <em>.</em>
              </h1>
              <p>
                {onlySaved
                  ? "Your bookmarked designs on this device."
                  : "Explore interactive 3D components. Copy the code and drop it into your React app."}
              </p>
              {!onlySaved && (
                <>
                  <div className="filters">
                    <div className="choices">
                      {categories.map((c) => (
                        <button
                          key={c}
                          aria-pressed={c === category}
                          onClick={() => select(c)}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                    <label className="sort">
                      <select
                        aria-label="Sort designs"
                        value={sort}
                        onChange={(e) => order(e.target.value)}
                      >
                        {["Featured", "Name A–Z", "Name Z–A"].map((v) => (
                          <option key={v}>{v}</option>
                        ))}
                      </select>
                      <ChevronDown />
                    </label>
                    <div className="density">
                      <button
                        aria-label="Large grid"
                        aria-pressed={!compact}
                        onClick={() => density(false)}
                      >
                        <LayoutGrid />
                      </button>
                      <button
                        aria-label="Compact grid"
                        aria-pressed={compact}
                        onClick={() => density(true)}
                      >
                        <Grid3X3 />
                      </button>
                    </div>
                  </div>
                  <div className="browse">
                    {(["Material", "Motion"] as const).map((label, i) => (
                      <select
                        key={label}
                        aria-label={label}
                        value={i ? motion : finish}
                        onChange={(e) =>
                          (i ? setMotion : setFinish)(e.target.value)
                        }
                      >
                        <option value="">
                          All {i ? "motions" : "finishes"}
                        </option>
                        {[
                          ...new Set(
                            catalog.map((item) =>
                              i ? item.signature : item.finish,
                            ),
                          ),
                        ]
                          .sort()
                          .map((name) => (
                            <option key={name}>{name}</option>
                          ))}
                      </select>
                    ))}
                    <button onClick={() => pause(!paused)}>
                      {paused ? "Play all" : "Pause all"}
                    </button>
                  </div>
                </>
              )}
              <div className={compact ? "grid compact" : "grid"}>
                {results.map((item) => (
                  <Card
                    key={item.id}
                    paused={paused || modal !== undefined}
                    active={active === item.id && modal === undefined}
                    activate={(on) => {
                      setActive(on ? item.id : "");
                      if (on) pause(false);
                    }}
                    item={item}
                    saved={saved.includes(item.id)}
                    toggle={() => toggle(item.id)}
                    open={() => open(item)}
                  />
                ))}
              </div>
              {!results.length && (!onlySaved || !saved.length) && (
                <div className="empty">
                  <h2>
                    {onlySaved && !saved.length
                      ? "No saved designs yet"
                      : "No matching designs"}
                  </h2>
                  <button
                    onClick={() => {
                      updateTab("Components");
                      setGroup(groups[0]);
                    }}
                  >
                    Browse all designs
                  </button>
                </div>
              )}
            </>
          )}
          {(gallery || onlySaved) && (
            <Gallery
              key={tab}
              favorites={onlySaved}
              saved={saved}
              query={search}
              toggle={toggle}
              suspended={modal !== undefined}
            />
          )}
          {browse && group === "Shaders" && (
            <Gallery shaders saved={saved} toggle={toggle} query={search} />
          )}
          {(onlySaved ||
            (browse && group !== groups[0] && group !== "Shaders")) && (
            <EffectGallery
              group={onlySaved ? "Favorites" : group}
              saved={saved}
              toggle={toggle}
              query={search}
            />
          )}
          {(onlySaved ||
            (browse && ["Loaders", "Text Animations"].includes(group))) && (
            <Extras
              tab={
                onlySaved
                  ? "Favorites"
                  : group === "Text Animations"
                    ? "Text Effects"
                    : group
              }
              saved={saved}
              query={search}
              toggle={toggle}
            />
          )}
        </div>
      </main>
      {modal !== undefined && (
        <Inspector
          item={modal}
          close={() => {
            if (location.hash.startsWith("#design="))
              history.replaceState(null, "", location.href.split("#")[0]);
            open(undefined);
          }}
        />
      )}
    </>
  );
}

import "./editor.css";
