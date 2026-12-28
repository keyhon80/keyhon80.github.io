import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { createHash } from "node:crypto";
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
// The hand-written files in public/assets keep the same URL on every deploy, so a browser that
// saved an older copy can show new HTML with an old stylesheet. This adds ?v=<content hash> to
// each stylesheet and script those pages load, so the URL changes whenever the file does.
function versionAssets() {
  let outDir = "dist";
  const pages = ["index.html", "plan/index.html"];
  return {
    name: "version-assets",
    apply: "build",
    configResolved(config) { outDir = resolve(config.root, config.build.outDir); },
    closeBundle() {
      // ship-loader.js adds assets/game.js only when ship mode starts, so version that URL first.
      const loader = resolve(outDir, "assets/ship-loader.js");
      const game = resolve(outDir, "assets/game.js");
      if (existsSync(loader) && existsSync(game)) {
        const v = createHash("sha256").update(readFileSync(game)).digest("hex").slice(0, 10);
        writeFileSync(loader, readFileSync(loader, "utf8").replace(/(["'])assets\/game\.js\1/g, `$1assets/game.js?v=${v}$1`));
      }
      for (const page of pages) {
        const file = resolve(outDir, page);
        if (!existsSync(file)) continue;
        const html = readFileSync(file, "utf8").replace(
          /(<(?:link|script)\b[^>]*?\b(?:href|src)=")((?:\/|\.\.\/|\.\/)?assets\/[\w.-]+\.(?:css|js))(")/g,
          (all, pre, url, post) => {
            const asset = resolve(outDir, url.replace(/^(\.\.\/|\.\/|\/)/, ""));
            if (!existsSync(asset)) return all;
            const v = createHash("sha256").update(readFileSync(asset)).digest("hex").slice(0, 10);
            return pre + url + "?v=" + v + post;
          },
        );
        writeFileSync(file, html);
      }
    },
  };
}

export default defineConfig({
  plugins: [
    publicNames(),
    versionAssets(),
    vue({
      // Keep spaces between inline elements exactly as written, so the page looks the same as before.
      template: { compilerOptions: { whitespace: "preserve" } },
    }),
  ],
  // Bundled files go to dist/build/, so they never mix with the hand-written files in public/assets/.
  build: { assetsDir: "build" },
});
