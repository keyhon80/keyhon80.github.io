// Entry point. Vite starts here (index.html loads this file as a module).
// createApp makes a Vue app from the root component, and mount() renders it into <div id="app">.
import { createApp } from "vue";
import App from "./App.vue";

createApp(App).mount("#app");
