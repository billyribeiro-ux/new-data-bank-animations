// Vite uses this adapter only for local-file ZIPs. All original project files
// remain at the same path relative to the archive's top-level index.
import { sites, address as route, image as asset, type Site } from "../src/lib/dispatch/catalog";
export * from "../src/lib/dispatch/catalog";
export function address(site: Site, part = -1) {
  return route(site, part).slice(1) + "index.html";
}
export function image(site: Site, i = 0) {
  return asset(site, i).slice(1);
}
export function adjacent(_site: Site, _step: number) {
  return sites[Number(document.body.dataset.next)];
}
