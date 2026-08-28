import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    // The multi-transition WebMCP flow tests (propose -> revise -> approve ->
    // lock) each trigger several tool-registration effects, and Toasty's
    // portal-rendered toasts add real DOM overhead on every one of them.
    // Default (5000ms) is too tight for that combined with this project's
    // already-heavy jsdom + Kumo component tree.
    testTimeout: 15000
  }
});
