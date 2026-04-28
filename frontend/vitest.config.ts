import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["src/tests/**/*.test.ts"],
    environment: "jsdom",
    setupFiles: ["./src/tests/setup.ts"],
    globals: true,
    clearMocks: true,
  },
});
