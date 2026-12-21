import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://contractorbondindex.com",
  output: "static",
  trailingSlash: "always",
  build: {
    format: "directory"
  }
});
