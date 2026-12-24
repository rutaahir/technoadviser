import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  base: "/home/",
  plugins: [react()],
  build: {
    outDir: path.resolve(__dirname, "../home"),
    emptyOutDir: true,
    sourcemap: false,
  },
  server: {
    port: 3000,
    proxy: {
      "/api": "http://localhost:5000",
      "/client": "http://localhost:5000",
    },
  },
});
