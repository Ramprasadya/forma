import { useEffect, useRef, type MutableRefObject } from "react";
import type { Entry } from "../library/catalog";
import type { Design } from "../library/model";
import { mount } from "../library/engine";
import type { Settings } from "../library/settings";
const models = import.meta.glob<Design>("../designs/*.ts", { eager: true });
export type Handle = ReturnType<typeof mount>;
export default function Live({
  item,
  options,
  apiRef,
  pointerTilt = 0,
}: {
  pointerTilt?: number;
  item: Entry;
  options: Settings;
  apiRef?: MutableRefObject<Handle | null>;
}) {
  const host = useRef<HTMLDivElement>(null),
    instance = useRef<Handle | null>(null);
  const current = useRef(options);
  useEffect(() => {
    current.current = options;
    instance.current?.update(options);
  }, [options]);
  useEffect(() => {
    const el = host.current!;
    let app: Handle;
    try {
      app = mount(
        el,
        models["../designs/" + item.id + ".ts"],
        item.id,
        current.current,
        undefined,
        pointerTilt,
      );
    } catch (error) {
      console.error(error);
      el.dataset.failed = "true";
      return;
    }
    instance.current = app;
    if (apiRef) apiRef.current = app;
    return () => {
      instance.current = null;
      if (apiRef) apiRef.current = null;
      app.dispose();
    };
  }, [item, apiRef, options.segments, pointerTilt]);
  return (
    <div ref={host} className="render">
      <img src={item.image} alt={item.name} />
      <small>Static preview · WebGL unavailable</small>
    </div>
  );
}
