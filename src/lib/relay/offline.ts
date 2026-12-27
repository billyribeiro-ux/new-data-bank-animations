import { mount } from "svelte";
import Player from "./Player.svelte";
import { film, type Volume } from "./volume";
import { validCue } from "./cue";
const data = document.body.dataset;
const q = new URLSearchParams(location.search),
  alt = q.get("cue") ?? "",
  take = q.get("take") ?? "";
const direction = alt === "0" || validCue(alt) ? Number(alt) : Number(data.cue ?? 0);
const movie = film(data.volume as Volume, Number(data.folio));
const script = document.querySelector<HTMLScriptElement>('script[src$="player.js"]');
const chapter = Number(data.chapter);
const nodes = document.querySelector("template")!.content.querySelectorAll("section");
for (const node of nodes)
  movie.story[Number(node.id.slice(1)) - 1] = node.querySelector("p")!.textContent!;
mount(Player, {
  target: document.body,
  props: {
    movie,
    title: movie.title,
    labels: movie.labels,
    initial: validCue(take) ? Number(take) : Number(data.take),
    direction,
    chapter,
    offline: script ? "pack" : "single",
  },
});
