import { stage } from "../library/finishes";
import { Bookmark } from "lucide-react";
import type { Entry } from "../library/catalog";
import { CopyButton } from "./CopyButton";
type Props = {
  item: Entry;
  saved: boolean;
  toggle: () => void;
  open: () => void;
};
export function Card({ item, saved, toggle, open }: Props) {
  return (
    <article>
      <button
        className="art"
        style={{ background: stage(item.colors) }}
        onClick={open}
        aria-label={"Preview " + item.name}
      >
        <img loading="lazy" alt="" src={item.image} />
      </button>
      <button
        className="save"
        aria-pressed={saved}
        aria-label={(saved ? "Unsave " : "Save ") + item.name}
        onClick={toggle}
      >
        <Bookmark fill={saved ? "currentColor" : "none"} />
      </button>
      <div className="caption">
        <button onClick={open}>
          {item.name}
          <small>
            {item.category} <span>·</span> {item.finish}
          </small>
        </button>
        <CopyButton text={item.code} />
      </div>
    </article>
  );
}
