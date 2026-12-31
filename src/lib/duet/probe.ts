import { model } from "../festival/model.ts";
import { illustrate } from "../festival/illustrate.ts";
import { pair } from "./pair.ts";
export function render(canvas: HTMLCanvasElement, three: boolean) {
  return pair(canvas, three ? model : illustrate);
}
