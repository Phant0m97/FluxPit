import { createRouter } from "@tanstack/react-router";
import { AppErrorComponent } from "@/lib/error-component";
import { previewPathRewrite } from "@/lib/preview-path-prefix";
import { routeTree } from "./routeTree.gen";

/**
 * Vite `base` is `/flux-pit/`. TanStack Start injects that as the router
 * basepath (`TSS_ROUTER_BASEPATH`) during hydration and SSR so routes, links,
 * and assets stay under the GitHub Pages subdirectory. `previewPathRewrite`
 * still strips a path-based preview prefix when one is present.
 */
export function getRouter() {
  return createRouter({
    routeTree,
    basepath: "/flux-pit",
    rewrite: previewPathRewrite(),
    defaultErrorComponent: AppErrorComponent,
  });
}
