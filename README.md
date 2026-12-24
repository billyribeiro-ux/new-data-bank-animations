# Sakae motion editions

Eight original, prerendered SvelteKit sites share a reversible scroll controller. Each row below shows one journey from its first frame through its final action.

![Casa Lume, Sector 27, Pelagic and Northline](evidence/sheet1440-3.jpg)
![Offset, Vesper, Flux Lab and Pace](evidence/sheet1440-7.jpg)

| Site      | Path      | Default transition | Final action                         |
| --------- | --------- | ------------------ | ------------------------------------ |
| Casa Lume | /         | Aperture           | Save a museum itinerary              |
| Sector 27 | /sector/  | Overtake           | Export a race date to a calendar     |
| Pelagic   | /pelagic/ | Dive               | Download selected marine field notes |
| Northline | /north/   | Traverse           | Export a packing checklist           |
| Offset    | /offset/  | Press              | Create a project brief               |
| Vesper    | /vesper/  | Leaves             | Save a fragrance selection           |
| Flux Lab  | /flux/    | Orbit              | Render a WebGL 2 sculpture as PNG    |
| Pace      | /pace/    | Stack              | Export a savings schedule as CSV     |

These fictional experiences run locally in the browser. The forms create files on your device. They never place orders, reserve tickets or transfer funds.

## Run

```sh
pnpm install --frozen-lockfile
pnpm exec svelte-kit sync
pnpm exec vp dev
```

Open **All sites** to switch worlds. Use a wheel, swipe or arrow keys to change chapters. Drag the timeline on a wide screen to scrub. In **Menu**, choose a different section transition or reduce motion. A system preference for reduced motion takes priority.

## Reuse

- `src/lib/Stage.svelte` converts native scroll distance into floating-point chapter progress. It owns navigation, settling and keyboard input.
- `src/lib/Panel.svelte` passes the signed distance from a chapter to `transitions/stage.ts`. A distance of zero means the chapter is centered. A positive distance means it is ahead.
- Each file under `scenes/` contains a journey. Reuse a section by moving its Panel, styles and state together, assigning its new index and updating the chapter list in `src/lib/catalog.ts`. The route in `src/routes/[[edition]]/` pairs sites and components in catalog order.

## Verify

```sh
pnpm exec vp check
pnpm exec tsc --noEmit
pnpm exec vp test run
pnpm exec vp build
pnpm exec vp preview --host 127.0.0.1 --port 4480 --strictPort
```

With Chrome installed and the preview running, run `node evidence/motion.mjs` in another terminal. It records first-transition frame changes, cumulative layout shifts and active animation callbacks and WebGL contexts across site changes. The last sample at each width returns to Casa Lume for the cleanup check.

[Package registry receipts](evidence/stack.json) · [Interaction and layout checks](evidence/verification.json) · [Motion samples](evidence/motion.json)
