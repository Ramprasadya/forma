import { useState, useRef } from "react";
import {
  Bookmark,
  Pause,
  Play,
  Maximize,
  SlidersHorizontal,
} from "lucide-react";
import { CopyButton } from "../components/CopyButton";
import { Hero } from "./Hero";
import { template } from "./content";
import { BackgroundEditor } from "./Editor";
import { backgrounds, filters, type Backdrop } from "./registry";
import { source } from "./source";
import "./gallery.css";
type Shared = { saved: string[]; toggle: (id: string) => void };
function Preview({
  item,
  saved,
  toggle,
  open,
  hero,
  suspended,
}: {
  item: Backdrop;
  open: () => void;
  hero: boolean;
  suspended: boolean;
} & Shared) {
  const [paused, pause] = useState(false),
    [fps, measure] = useState<number | null>(null);
  const frame = useRef<HTMLDivElement>(null);
  const bookmarked = saved.includes(item.id);
  return (
    <article>
      <div className="hero-frame" ref={frame}>
        <Hero
          item={item}
          options={{
            ...item.defaults,
            height: "100%",
            quality: "Low",
            pixelRatio: 1,
          }}
          paused={paused || suspended}
          fps={measure}
          content={template(hero ? "Hero section" : "Background only")}
          action={() => {
            if (document.fullscreenElement)
              void document.exitFullscreen().then(open);
            else open();
          }}
        />
        <div className="bg-actions">
          <button
            onClick={() => pause(!paused)}
            title={paused ? "Play" : "Pause"}
          >
            {paused ? <Play /> : <Pause />}
          </button>
          <button
            title="Fullscreen"
            onClick={() =>
              document.fullscreenElement
                ? document.exitFullscreen()
                : frame.current?.requestFullscreen()
            }
          >
            <Maximize />
          </button>
          <button
            title={bookmarked ? "Remove from favorites" : "Add to favorites"}
            aria-pressed={bookmarked}
            onClick={() => toggle(item.id)}
          >
            <Bookmark fill={bookmarked ? "currentColor" : "none"} />
          </button>
        </div>
        <small className="meter">
          {paused
            ? "Paused"
            : fps === null
              ? "Auto"
              : fps < 0
                ? "Fallback"
                : fps
                  ? fps + " fps"
                  : "Static"}
        </small>
      </div>
      <div className="caption">
        <button onClick={open}>
          {item.name}
          <small>{item.tags[0]}</small>
        </button>
        <button onClick={open}>
          <SlidersHorizontal />
          Customize
        </button>
        <CopyButton text={() => source(item.id, item.defaults)} />
      </div>
    </article>
  );
}
export function Gallery({
  saved,
  toggle,
  query,
  shaders = false,
  favorites = false,
  suspended = false,
}: Shared & {
  query: string;
  shaders?: boolean;
  favorites?: boolean;
  suspended?: boolean;
}) {
  const [filter, select] = useState("All"),
    [hero, show] = useState(false),
    [item, open] = useState<Backdrop>();
  const matches = backgrounds.filter(
    (b) =>
      (!shaders ||
        b.tags.includes("Shaders") ||
        ["BlackHole", "TopographicLines"].includes(b.id)) &&
      (!favorites || saved.includes(b.id)) &&
      (filter === "All" || b.tags.includes(filter)) &&
      [b.id, b.name, ...b.tags]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  if (favorites && !matches.length) return null;
  return (
    <div className="backgrounds">
      {favorites ? (
        <h2>Backgrounds</h2>
      ) : (
        <>
          <h1>
            {shaders ? "Shader Effects" : "Backgrounds"}
            <em>.</em>
          </h1>
          <p>
            Try animated backgrounds behind your own content. Copy a React
            wrapper when it fits.
          </p>
          <div className="filters">
            <div className="choices">
              {(shaders
                ? ["All", "Waves", "Minimal", "Space", "Interactive"]
                : filters
              ).map((v) => (
                <button
                  key={v}
                  aria-pressed={v === filter}
                  onClick={() => select(v)}
                >
                  {v}
                </button>
              ))}
            </div>
            <label className="sample">
              <input
                type="checkbox"
                checked={hero}
                onChange={(e) => show(e.target.checked)}
              />{" "}
              Hero preview
            </label>
          </div>
        </>
      )}
      <div className="bg-grid">
        {matches.map((b) => (
          <Preview
            key={b.id}
            hero={hero}
            suspended={suspended || !!item}
            saved={saved}
            toggle={toggle}
            item={b}
            open={() => open(b)}
          />
        ))}
      </div>
      {!matches.length && <div className="empty">No matching backgrounds.</div>}
      {item && (
        <BackgroundEditor
          item={item}
          withHero={hero}
          close={() => open(undefined)}
        />
      )}
    </div>
  );
}
