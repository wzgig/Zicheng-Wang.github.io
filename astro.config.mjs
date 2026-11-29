import { defineConfig } from "astro/config";

// For a username.github.io repository, keep base as "".
// For a project repository, set base to "/repository-name".
const base = "/Zicheng-Wang.github.io";

export default defineConfig({
  site: "https://wzgig.github.io",
  base,
  trailingSlash: "always",
  build: { format: "directory" },
});