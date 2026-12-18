import { useState } from "react";
export function useHistory<T>(init: () => T) {
  const [history, set] = useState(() => ({
    past: [] as T[],
    now: init(),
    future: [] as T[],
  }));
  function change(next: T) {
    set((h) => ({
      past: [...h.past.slice(-59), h.now],
      now: next,
      future: [],
    }));
  }
  function undo() {
    set((h) =>
      h.past.length
        ? {
            past: h.past.slice(0, -1),
            now: h.past[h.past.length - 1],
            future: [h.now, ...h.future],
          }
        : h,
    );
  }
  function redo() {
    set((h) =>
      h.future.length
        ? {
            past: [...h.past, h.now],
            now: h.future[0],
            future: h.future.slice(1),
          }
        : h,
    );
  }
  return {
    value: history.now,
    change,
    undo,
    redo,
    canUndo: !!history.past.length,
    canRedo: !!history.future.length,
  };
}
