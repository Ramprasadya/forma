#!/usr/bin/env node
import { constants, copyFileSync, mkdirSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
const folder = fileURLToPath(new URL("./components/", import.meta.url));
const list = readdirSync(folder).filter((f) => f.endsWith(".tsx"));
const [cmd, name, directory = "src/components/forma"] = process.argv.slice(2);
if (cmd === "list") console.log(list.map((f) => f.slice(0, -4)).join("\n"));
else if (cmd === "add" && list.includes(name + ".tsx")) {
  mkdirSync(directory, { recursive: true });
  const dest = resolve(directory, name + ".tsx");
  try {
    copyFileSync(resolve(folder, name + ".tsx"), dest, constants.COPYFILE_EXCL);
    console.log("Created " + dest);
  } catch (e) {
    if (e.code !== "EEXIST") throw e;
    console.error("File already exists: " + dest);
    process.exitCode = 1;
  }
} else {
  console.error("Use forma list or forma add <Component> [folder]");
  process.exitCode = 1;
}
