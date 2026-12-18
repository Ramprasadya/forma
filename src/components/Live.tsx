import type { Entry } from "../library/catalog";
import type { Design } from "../library/model";
import { Viewport } from "../library/Viewport";
const models = import.meta.glob<Design>("../designs/*.ts", { eager: true });
export default function Live({ item }: { item: Entry }) {
  return (
    <Viewport
      design={models["../designs/" + item.id + ".ts"]}
      fallback={
        <>
          <img src={item.image} alt={item.name} />
          Static preview · WebGL unavailable
        </>
      }
    />
  );
}
