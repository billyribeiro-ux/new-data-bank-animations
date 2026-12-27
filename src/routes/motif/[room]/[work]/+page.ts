import { error } from "@sveltejs/kit";
import { rooms } from "#lib/motif/catalog.ts";
export const prerender = true;
export const trailingSlash = "always";
export const entries = () =>
  rooms.flatMap((room) => room.works.map((w) => ({ room: room.key, work: w.slug })));
export function load({ params }: { params: { room: string; work: string } }) {
  const r = rooms.findIndex((x) => x.key === params.room),
    d = rooms[r]?.works.findIndex((x) => x.slug === params.work) ?? -1;
  if (d < 0) error(404, "Unknown work");
  return { r, d };
}
