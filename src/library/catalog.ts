import { originalColors } from "./finishes";
import model from "./model.ts?raw";
import viewport from "./Viewport.tsx?raw";
import { assemble } from "./assemble";
const shapes = import.meta.glob<string>("../designs/*.ts", {
  query: "?raw",
  import: "default",
  eager: true,
});
const entries = [
  ["LiquidMetal", "Organic", "Mercury"],
  ["PearlShell", "Organic", "Pearl"],
  ["Orrery", "Wireframe", "Brass"],
  ["PrismKnot", "Abstract", "Iridescent"],
  ["FluxRing", "Geometric", "Ribbed"],
  ["GlassStack", "Geometric", "Glossy"],
  ["Bloom", "Organic", "Satin"],
  ["WireOrbit", "Wireframe", "Electric"],
  ["ChromeBurst", "Organic", "Chrome"],
  ["SolarCoil", "Wireframe", "Gold"],
  ["IceCube", "Geometric", "Chrome"],
  ["Ribbon", "Abstract", "Glossy"],
];
export const catalog = entries.map(([id, category, finish]) => ({
  id,
  name: id.replace(/([a-z])([A-Z])/g, "$1 $2"),
  colors: originalColors(shapes["../designs/" + id + ".ts"]),
  category,
  finish,
  image: import.meta.env.BASE_URL + "previews/" + id + ".png",
  code: () => assemble(id, model, viewport, shapes["../designs/" + id + ".ts"]),
}));
export type Entry = (typeof catalog)[number];
export const categories = [
  "All designs",
  ...new Set(catalog.map((item) => item.category)),
];
