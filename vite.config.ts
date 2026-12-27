import adapter from "@sveltejs/adapter-static";
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vite-plus";

export default defineConfig({
  // The compiled offline player is stored byte-for-byte in the folio archives.
  fmt: { ignorePatterns: ["static/vitrine/player.js"] },
  lint: { ignorePatterns: ["static/vitrine/player.js"] },
  plugins: [sveltekit({ adapter: adapter(), prerender: { concurrency: 12 } })],
});
