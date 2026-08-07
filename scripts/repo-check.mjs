import { readdir, readFile, stat } from "node:fs/promises";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const rootPath = fileURLToPath(new URL("../", import.meta.url));
const forbiddenNames = [/^\.env$/i, /\.pem$/i, /\.key$/i, /\.p12$/i, /\.pfx$/i];
const secretPatterns = [
  /LINE_CHANNEL_SECRET\s*=\s*[0-9a-f]{32,}/i,
  /LINE_CHANNEL_ACCESS_TOKEN\s*=\s*[A-Za-z0-9+/_=.\-]{40,}/,
  /Authorization:\s*Bearer\s+[A-Za-z0-9._-]{20,}/i,
];

const findings = [];

async function walk(path) {
  for (const name of await readdir(path)) {
    if ([".git", "node_modules", "dist"].includes(name)) continue;
    const full = join(path, name);
    const info = await stat(full);
    if (info.isDirectory()) {
      await walk(full);
      continue;
    }
    const rel = relative(rootPath, full);
    if (forbiddenNames.some((pattern) => pattern.test(name))) {
      findings.push(`forbidden filename: ${rel}`);
    }
    if (info.size > 1_000_000) continue;
    const text = await readFile(full, "utf8").catch(() => "");
    for (const pattern of secretPatterns) {
      if (pattern.test(text)) findings.push(`possible secret pattern: ${rel}`);
    }
  }
}

await walk(rootPath);
if (findings.length) {
  console.error(findings.join("\n"));
  process.exit(1);
}
console.log("repository safety check: PASS");
