import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { readFileSync } from "node:fs";
import path from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "route-canonical-pages",
      generateBundle: {
        order: "post",
        handler(_, bundle) {
          const index = bundle["index.html"];
          if (!index || index.type !== "asset" || typeof index.source !== "string") {
            throw new Error("Missing built index.html");
          }
          const sitemap = readFileSync(path.resolve(import.meta.dirname, "client/public/sitemap.xml"), "utf8");
          for (const match of sitemap.matchAll(/<loc>(https:\/\/ubertradies\.online\/[a-z0-9-]+)<\/loc>/g)) {
            const url = match[1];
            const page = new URL(url).pathname.slice(1);
            this.emitFile({
              type: "asset",
              fileName: `${page}.html`,
              source: index.source.replace(
                '<link rel="canonical" href="https://ubertradies.online/"',
                `<link rel="canonical" href="${url}"`
              ),
            });
          }
        },
      },
    },
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
    },
  },
  envDir: path.resolve(import.meta.dirname),
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
  },
  server: {
    port: 3000,
    host: true,
  },
});
