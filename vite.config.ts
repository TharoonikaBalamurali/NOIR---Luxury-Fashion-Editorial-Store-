import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5173 },
  build: {
    rollupOptions: {
      // libraries in their own files: they rarely change, so returning visitors keep them cached
      output: { manualChunks: { react: ["react", "react-dom", "react-router-dom"], motion: ["framer-motion", "lenis"] } },
    },
  },
});
