import path from "path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    exclude: ["**/node_modules/**", "**/dist/**", "**/e2e/**"],
    globals: true,
    environment: "jsdom",
    root: ".",
    testTimeout: 30000,
    alias: {
      "@": path.resolve("."),
      "@/": path.resolve(".") + "/",
    },
  },
});