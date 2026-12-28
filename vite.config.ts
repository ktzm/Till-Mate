import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// In development, Vite serves the screens and forwards /api calls to the Express server.
export default defineConfig({
  plugins: [react()],
  server: { proxy: { "/api": "http://127.0.0.1:3000" } },
  build: { outDir: "dist" },
});
