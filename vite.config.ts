
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "path";

export default defineConfig({
  plugins: [react()],

  build: {
    
    outDir: "dist",
    emptyOutDir: true,
    

    rollupOptions: {
      input: {
        popup: resolve(__dirname, "popup.html"),
        archive: resolve(__dirname,"archive.html"),
        background: resolve(__dirname, "src/background.ts"),
        content: resolve(__dirname, "src/content.ts"),
        bridge: resolve(__dirname, "src/bridge.ts"),
      },

      output: {
       
        entryFileNames: (chunk) => {
          if (chunk.name === "background") {
            return "background.js";
          }

          if (chunk.name === "content") {
            return "content.js";
          }
          if( chunk.name === "bridge") {
            return "bridge.js";
          }
          return "assets/[name]-[hash].js";
      
        },
        
      },
    },
  },
});
