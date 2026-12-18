import { useEffect, useState } from "react";
import { Check, CodeXml } from "lucide-react";
export function CopyButton({
  text,
  label = "Copy code",
}: {
  text: () => string;
  label?: string;
}) {
  const [state, set] = useState("idle");
  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => set("idle"), 2000);
    return () => clearTimeout(timer);
  }, [state]);
  async function copy() {
    const value = text();
    try {
      await navigator.clipboard.writeText(value);
      set("copied");
    } catch {
      const area = document.createElement("textarea");
      area.value = value;
      (document.querySelector("dialog[open]") ?? document.body).append(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      if (!ok) window.prompt("Copy manually", value);
      set(ok ? "copied" : "idle");
    }
  }
  return (
    <button className="copy" onClick={copy} aria-live="polite">
      {state === "copied" ? (
        <>
          <Check /> Copied
        </>
      ) : (
        <>
          <CodeXml />
          {label}
        </>
      )}
    </button>
  );
}
