import { cpSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const root = join(process.cwd(), ".vercel/output/static");
const assets = join(root, "assets");
if (!existsSync(assets)) {
  console.warn("[fluxpit] no static assets to mirror");
  process.exit(0);
}
const dest = join(root, "flux-pit");
mkdirSync(dest, { recursive: true });
cpSync(assets, join(dest, "assets"), { recursive: true });
for (const file of ["favicon.svg", "og.jpg", "x-banner.jpg"]) {
  const from = join(root, file);
  if (existsSync(from)) cpSync(from, join(dest, file));
}
console.log("[fluxpit] mirrored static files under /flux-pit/");
