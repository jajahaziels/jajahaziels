// Adds ?v=<content hash> to every local asset link in README.md, so browsers
// and GitHub's image cache fetch a new copy whenever an image changes.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

const readme = readFileSync("README.md", "utf8");
const out = readme.replace(/(assets\/[\w-]+\.svg)(\?v=\w+)?/g, (_, p) =>
  `${p}?v=${createHash("sha1").update(readFileSync(p)).digest("hex").slice(0, 8)}`,
);
if (out !== readme) writeFileSync("README.md", out);
