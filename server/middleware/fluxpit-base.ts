/**
 * GitHub Pages hosts this app under `/flux-pit/`.
 * A visit to `/` redirects into that subdirectory.
 * `?install=1` stays on `/` so the Home Screen tutorial still owns it.
 * Static files are also mirrored under `flux-pit/` at build time so asset
 * URLs like `/flux-pit/assets/...` resolve on preview and on Vercel.
 */
interface FluxEvent {
  url: URL;
  req: { method: string };
}

export default function fluxPitBase(event: FluxEvent, next: () => unknown): unknown {
  const method = (event.req.method ?? "GET").toUpperCase();
  if (method !== "GET" || event.url.pathname !== "/") return next();
  if (event.url.searchParams.has("install")) return next();
  const dest = new URL(event.url);
  dest.pathname = "/flux-pit/";
  return Response.redirect(dest, 302);
}
