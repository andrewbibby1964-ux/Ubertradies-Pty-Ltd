import express from "express";
import { existsSync } from "fs";
import { createServer } from "http";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const server = createServer(app);

  // Serve static files from dist/public in production
  const staticPath =
    process.env.NODE_ENV === "production"
      ? path.resolve(__dirname, "public")
      : path.resolve(__dirname, "..", "dist", "public");

  app.use(express.static(staticPath));

  // Serve route-specific metadata where available, with an SPA fallback.
  app.get("*", (req, res) => {
    const page = req.path.match(/^\/([a-z0-9-]+)\/?$/)?.[1];
    const routeHtml = page && path.join(staticPath, `${page}.html`);
    res.sendFile(routeHtml && existsSync(routeHtml) ? routeHtml : path.join(staticPath, "index.html"));
  });

  const port = process.env.PORT || 3000;

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

startServer().catch(console.error);
