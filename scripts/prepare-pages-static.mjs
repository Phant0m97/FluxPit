import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const output = join(process.cwd(), ".vercel/output/static");
const indexPath = join(output, "index.html");
if (!existsSync(indexPath) || !existsSync(join(output, "assets")) || !existsSync(join(output, "portraits"))) {
  throw new Error("Static Pages output is missing the app shell or game assets.");
}

let html = readFileSync(indexPath, "utf8");
html = html
  .replace('<link rel="manifest" href="/__grok/manifest.webmanifest">', "")
  .replace('<link rel="apple-touch-icon" href="/__grok/icon-180.png">', "");

if (!html.includes('href="/flux-pit/__grok/manifest.webmanifest"')) {
  throw new Error("The static app shell is missing its project-path manifest URL.");
}

writeFileSync(indexPath, html);
writeFileSync(join(output, ".nojekyll"), "");
console.log("[pages] prepared static shell and preserved underscore paths");
