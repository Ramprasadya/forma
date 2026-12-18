import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
export default defineConfig({
  plugins: [
    react(),
    {
      name: "portable-sources",
      enforce: "pre",
      load(id) {
        if (!id.endsWith("?portable")) return;
        const source = readFileSync(id.split("?")[0], "utf8");
        return "export default " + JSON.stringify(stripTypeScriptTypes(source));
      },
    },
  ],
});
