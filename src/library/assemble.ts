/** Bundle the three local modules into a single client component. */
export function assemble(
  name: string,
  model: string,
  viewport: string,
  shape: string,
) {
  const imports = new Set<string>();
  const parts = [shape, model, viewport].map((source) =>
    source
      .trim()
      .replace(/^import .*;$/gm, (line) => {
        if (!line.includes('"./model"')) imports.add(line);
        return "";
      })
      .trim(),
  );
  return [
    '"use client";',
    ...imports,
    ...parts,
    `const design = {build, palette};
 export default function ${name}({spin = true}: {spin?: boolean}) {
 return <Viewport design={design} spin={spin} />;
 }`,
  ].join("\n\n");
}
