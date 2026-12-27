import { error } from "@sveltejs/kit";
import { rooms } from "#lib/motif/catalog.ts";
export const prerender = true;
export const trailingSlash = "always";
export const entries = () => rooms.map((room) => ({ room: room.key }));
export function load({ params }: { params: { room: string } }) {
  const r = rooms.findIndex((x) => x.key === params.room);
  if (r < 0) error(404, "Unknown studio");
  return { r };
}
