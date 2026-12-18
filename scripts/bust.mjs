// Points README image links at the last commit that changed assets/, e.g.
// https://raw.githubusercontent.com/<owner>/<repo>/<sha>/assets/hero-dark.svg
// A new image gets a new URL, so no browser or GitHub cache can serve an old copy.
import { readFileSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";

const repo = process.env.GITHUB_REPOSITORY || "jajahaziels/jajahaziels";
const sha = execSync("git log -1 --format=%H -- assets").toString().trim();
const base = `https://raw.githubusercontent.com/${repo}/${sha}/`;

const readme = readFileSync("README.md", "utf8");
const out = readme.replace(
  /(?:https:\/\/raw\.githubusercontent\.com\/[\w.-]+\/[\w.-]+\/\w+\/)?(assets\/[\w-]+\.svg)(?:\?v=\w+)?/g,
  (_, p) => base + p,
);
if (out !== readme) writeFileSync("README.md", out);
console.log(`assets pinned to ${sha.slice(0, 7)}`);
