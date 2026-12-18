import { useEffect, useRef, useState } from "react";
import {
  Bookmark,
  Search,
  BookOpen,
  LayoutGrid,
  Grid3X3,
  ChevronDown,
  X,
} from "lucide-react";
import { catalog, categories, type Entry } from "./library/catalog";
import { Inspector } from "./components/Inspector";
import { Card } from "./components/Card";
import "./App.css";
import { Gallery } from "./backgrounds/Gallery";
import { Extras } from "./components/Extras";
const sections = [
  "3D Elements",
  "Backgrounds",
  "Text Effects",
  "Loaders",
  "Favorites",
];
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
    [tab, setTab] = useState(() =>
      location.hash === "#backgrounds" ? "Backgrounds" : "3D Elements",
    );
  const onlySaved = tab === "Favorites",
    gallery = tab === "Backgrounds";
  const updateTab = (name: string) => {
    setTab(name);
    history.replaceState(
      null,
      "",
      location.pathname +
        location.search +
        (name === "Backgrounds" ? "#backgrounds" : ""),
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
          <button className="docs" onClick={() => open(null)}>
            <BookOpen />
            Docs
          </button>
        </nav>
      </header>
      <main>
        {(tab === sections[0] || onlySaved) && (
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
                      <option value="">All {i ? "motions" : "finishes"}</option>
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
                <button onClick={() => updateTab(sections[0])}>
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
        {!gallery && tab !== sections[0] && (
          <Extras tab={tab} saved={saved} query={search} toggle={toggle} />
        )}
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
