import { error } from "@sveltejs/kit";
import { worlds } from "#lib/afterlight/catalog.ts";
export const prerender = true;
export const trailingSlash = "always";
export const entries = () => worlds.map((room) => ({ room: room.key }));
export function load({ params }: { params: { room: string } }) {
  const r = worlds.findIndex((x) => x.key === params.room);
  if (r < 0) error(404, "Unknown studio");
  return { r };
}
