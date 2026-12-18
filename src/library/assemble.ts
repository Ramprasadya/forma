import type { Settings } from "./settings";
export type Format = "React" | "Next.js" | "Vanilla" | "React Three Fiber";
export function assemble(
  name: string,
  modules: string[],
  settings: Settings,
  format: Format = "React",
  js = false,
) {
  const imports = new Set<string>();
  const parts = modules.map((source) =>
    source
      .trim()
      .replace(/^import [^;]+;/gm, (line) => {
        if (!/from\s*["']\./.test(line)) imports.add(line.trim());
        return "";
      })
      .trim(),
  );
  const vanilla = format === "Vanilla",
    fiber = format === "React Three Fiber";
  if (!vanilla)
    imports.add('import { useEffect, useRef, createElement } from "react";');
  if (fiber)
    imports.add('import { Canvas, useThree } from "@react-three/fiber";');
  const type = (v: string) => (js ? "" : v);
  const options = type(": Partial<Settings>");
  const wrapper = vanilla
    ? `export default function ${name}(host${type(": HTMLElement")}, options${options} = {}) {
 return mount(host, design, "${name}", {...defaults,...options});
}`
    : `
${fiber ? "function Surface" : "export default function " + name}(props${options} = {}) {
 const options = {...defaults,...props};
 const instance = useRef${type("<ReturnType<typeof mount> | null>")}(null);
 ${fiber ? "const gl = useThree(state => state.gl);" : "const host = useRef" + type("<HTMLDivElement>") + "(null);"}
 useEffect(() => {
   const app = mount(${fiber ? "gl.domElement.parentElement!" : "host.current!"}, design, "${name}", options${fiber ? ",gl" : ""});
   instance.current = app;
   return () => app.dispose();
 }, [options.segments${fiber ? ",gl" : ""}]);
 useEffect(() => {instance.current?.update(options)});
 return ${fiber ? "null" : 'createElement("div", {ref:host,style:{width:"100%",height:"100%",minHeight:180}})'};
}
${
  fiber
    ? `export default function ${name}(props${options} = {}) {
 return createElement(Canvas, {frameloop:"never",children:createElement(Surface,{...props,key:"surface"})});
}`
    : ""
}`;
  return [
    vanilla ? "" : '"use client";',
    ...imports,
    ...parts,
    "const design = { build, palette };",
    "const defaults = " + JSON.stringify(settings, null, 2) + ";",
    js ? wrapper.replace(/!(?=, design)/g, "") : wrapper,
  ].join("\n\n");
}
