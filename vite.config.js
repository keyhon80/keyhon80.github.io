import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue({
      // Keep spaces between inline elements exactly as written, so the page looks the same as before.
      template: { compilerOptions: { whitespace: "preserve" } },
    }),
  ],
  // Bundled files go to dist/build/, so they never mix with the hand-written files in public/assets/.
  build: { assetsDir: "build" },
});
