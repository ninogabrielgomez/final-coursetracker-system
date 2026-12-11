import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
    plugins: [react()],
    server: {
        // Forward every /api request to the Express backend, so the pages can call fetch("/api/...")
        proxy: {
            "/api": "http://localhost:4500"
        }
    }
});
