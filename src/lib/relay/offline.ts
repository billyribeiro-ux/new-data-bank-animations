import { mount } from "svelte";
import Player from "./Player.svelte";
import { film, type Volume } from "./volume";
const data = document.body.dataset;
const movie = film(data.volume as Volume, Number(data.folio));
const script = document.querySelector<HTMLScriptElement>('script[src="player.js"]');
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
    initial: Number(data.take),
    chapter,
    offline: script ? "pack" : "single",
  },
});
