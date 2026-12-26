import { readFileSync, writeFileSync } from "node:fs";

// The visual roadmap needs only topic titles, not questions, answers or lesson bodies.
const lessons = JSON.parse(readFileSync(new URL("../data/completeLessons.json", import.meta.url), "utf8"));
const index = Object.fromEntries(Object.entries(lessons).map(([id, lesson]) => [
  id, lesson.topics.map(({title}) => title.replace(/^Applied lab:/, "Worked application:")),
]));
writeFileSync(new URL("../../frontend/src/data/journeyTopics.json", import.meta.url), JSON.stringify(index, null, 2) + "\n");
console.log("Roadmap topic index synchronized.");
