import { copyFileSync, mkdirSync } from "node:fs";
const target = new URL("../../frontend/src/data/", import.meta.url);
mkdirSync(target, { recursive: true });
for (const filename of ["catalog.json", "practice.json", "planner.mjs", "projectGuides.json"]) {
  copyFileSync(
    new URL("../data/" + filename, import.meta.url),
    new URL(filename, target),
  );
}
console.log("Frontend catalog synchronized with backend data.");
