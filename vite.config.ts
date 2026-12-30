import { installTrails } from "./wildlight-server";
import adapter from "@sveltejs/adapter-static";
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vite-plus";

export default defineConfig({
  // The compiled offline player is stored byte-for-byte in the folio archives.
  fmt: {
    ignorePatterns: [
      "static/vitrine/player.js",
      "static/wildlight/player.js",
      "static/relay/player.js",
      "static/kino.html",
      "static/forma.html",
      "static/pulse.html",
    ],
  },
  lint: {
    ignorePatterns: [
      "static/vitrine/player.js",
      "static/wildlight/player.js",
      "static/relay/player.js",
      "static/kino.html",
      "static/forma.html",
      "static/pulse.html",
    ],
  },
  plugins: [
    {
      name: "wildlight-trails",
      configureServer: installTrails,
      configurePreviewServer: installTrails,
    },
    sveltekit({ adapter: adapter(), prerender: { concurrency: 12 } }),
  ],
});
