import { defineConfig } from "vitest/config";
import vue from "@vitejs/plugin-vue";

export default defineConfig({
    plugins: [vue()],
    // Same alias the apps use: in-DOM (Blade) templates need the runtime compiler.
    resolve: { alias: [{ find: /^vue$/, replacement: "vue/dist/vue.esm-bundler.js" }] },
    test: { environment: "jsdom", include: ["tests/**/*.test.js"] },
});
