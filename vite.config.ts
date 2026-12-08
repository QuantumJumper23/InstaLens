import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        popup: "popup.html",
        archive: "archive.html",
        background: "src/extension/background.ts",
        content: "src/extension/content.ts",
        bridge: "src/extension/bridge.ts",
      },
      output: {
        entryFileNames: chunk =>
          ["background", "content", "bridge"].includes(chunk.name)
            ? "[name].js"
            : "assets/[name]-[hash].js",
      },
    },
  },
});
