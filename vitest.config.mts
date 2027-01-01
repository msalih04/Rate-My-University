import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    include: ["src/**/*.test.ts"],
    // Keeps tests offline and off the developer's own database.
    env: { GEMINI_API_KEY: "", DATABASE_URL: "file::memory:", DATABASE_AUTH_TOKEN: "" },
  },
});
