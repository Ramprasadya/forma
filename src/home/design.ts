import { catalog } from "../library/catalog";

export function design(id: string) {
  const entry = catalog.find(item => item.id === id);
  if (!entry) throw new Error("Unknown homepage design " + id);
  return entry;
}
