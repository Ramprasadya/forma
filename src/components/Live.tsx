import { useMemo } from "react";
import type { Entry } from "../library/catalog";
import type { Design } from "../library/model";
import { Viewport } from "../library/Viewport";
const models = import.meta.glob<Design>("../designs/*.ts", { eager: true });
export default function Live({
  item,
  colors,
}: {
  item: Entry;
  colors: string;
}) {
  const design = useMemo(
    () => ({
      ...models["../designs/" + item.id + ".ts"],
      palette: colors.split(" "),
    }),
    [item, colors],
  );
  return (
    <Viewport
      design={design}
      fallback={
        <>
          <img src={item.image} alt={item.name} />
          Static preview · WebGL unavailable
        </>
      }
    />
  );
}
