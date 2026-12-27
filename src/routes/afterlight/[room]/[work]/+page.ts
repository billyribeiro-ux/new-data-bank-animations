import { error } from "@sveltejs/kit";
import { worlds } from "#lib/afterlight/catalog.ts";
export const prerender = true;
export const trailingSlash = "always";
export const entries = () =>
  worlds.flatMap((room) => room.works.map((w) => ({ room: room.key, work: w.slug })));
export function load({ params }: { params: { room: string; work: string } }) {
  const r = worlds.findIndex((x) => x.key === params.room),
    d = worlds[r]?.works.findIndex((x) => x.slug === params.work) ?? -1;
  if (d < 0) error(404, "Unknown work");
  return { r, d };
}
