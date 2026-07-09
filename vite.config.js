import { defineConfig } from "vite";

// Served from https://<user>.github.io/Escape/, so assets must resolve
// relative to that subpath rather than the domain root.
export default defineConfig({
  base: "/Escape/",
});
