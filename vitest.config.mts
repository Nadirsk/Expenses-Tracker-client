import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

const projectRoot = import.meta.dirname;

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./vitest.setup.ts"],
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
    /*
     * The default `forks` pool cannot start workers when the project path
     * contains a space (this one lives in "…/Expenses Tracker") — the worker
     * entry is passed as a percent-encoded URL that Node then fails to resolve.
     * Threads have no such problem.
     */
    pool: "threads",
  },
  resolve: {
    alias: {
      "@": path.resolve(projectRoot, "./src"),
    },
  },
});
