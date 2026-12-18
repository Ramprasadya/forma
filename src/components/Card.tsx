import { lazy, Suspense, useState, useEffect, useRef } from "react";
import { stage } from "../library/finishes";
import { Bookmark, Play, Pause, SlidersHorizontal } from "lucide-react";
import type { Entry } from "../library/catalog";
import type { Handle } from "./Live";
import { CopyButton } from "./CopyButton";
const Live = lazy(() => import("./Live"));
type Props = {
  item: Entry;
  saved: boolean;
  toggle: () => void;
  open: () => void;
  active: boolean;
  activate: (on: boolean) => void;
  paused: boolean;
};
export function Card({
  item,
  saved,
  toggle,
  open,
  active,
  activate,
  paused,
}: Props) {
  const [view, setView] = useState(false);
  const card = useRef<HTMLElement>(null),
    api = useRef<Handle | null>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) =>
      setView(entry.isIntersecting),
    );
    observer.observe(card.current!);
    return () => observer.disconnect();
  }, []);
  const image = <img loading="lazy" alt="" src={item.image} />;
  return (
    <article ref={card} className={view && !paused ? "moving" : ""}>
      <div className="art" style={{ background: stage(item.colors) }}>
        {active ? (
          <Suspense fallback={image}>
            <Live
              apiRef={api}
              item={item}
              options={{ ...item.defaults, segments: 0.5, playing: !paused }}
            />
          </Suspense>
        ) : (
          <button
            className="poster"
            onClick={open}
            aria-label={"Customize " + item.name}
          >
            {image}
          </button>
        )}
      </div>
      <button
        className="save"
        aria-pressed={saved}
        aria-label={(saved ? "Unsave " : "Save ") + item.name}
        onClick={toggle}
      >
        <Bookmark fill={saved ? "currentColor" : "none"} />
      </button>
      <div className={"quick " + (active ? "pinned" : "")}>
        <button
          title={active ? "Stop preview" : "Play interactive preview"}
          onClick={() => activate(!active)}
        >
          {active ? <Pause /> : <Play />}
        </button>
        <button onClick={open}>
          <SlidersHorizontal /> Customize
        </button>
      </div>
      <div className="caption">
        <button onClick={open}>
          {item.name}
          <small>
            {item.category} · {item.finish}
          </small>
        </button>
        <CopyButton text={() => item.code()} />
      </div>
    </article>
  );
}
