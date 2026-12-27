import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { applyPublicNames } from "./scripts/public-names.js";

// Applies scripts/public-names.js to public-map.json, in the built site and in the dev server.
function publicNames() {
  let outDir = "dist";
  return {
    name: "public-names",
    configResolved(config) { outDir = resolve(config.root, config.build.outDir); },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url || !/\/public-map\.json(\?|$)/.test(req.url)) return next();
        const file = resolve(server.config.root, "public/public-map.json");
        res.setHeader("Content-Type", "application/json");
        res.end(applyPublicNames(readFileSync(file, "utf8")));
      });
    },
    closeBundle() {
      const file = resolve(outDir, "public-map.json");
      if (existsSync(file)) writeFileSync(file, applyPublicNames(readFileSync(file, "utf8")));
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    publicNames(),
    vue({
      // Keep spaces between inline elements exactly as written, so the page looks the same as before.
      template: { compilerOptions: { whitespace: "preserve" } },
    }),
  ],
  // Bundled files go to dist/build/, so they never mix with the hand-written files in public/assets/.
  build: { assetsDir: "build" },
});
