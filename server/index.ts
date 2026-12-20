import express from "express";
import { readdirSync } from "fs";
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
  const pages = new Set(readdirSync(staticPath).filter((file) => /^[a-z0-9-]+\.html$/.test(file)));

  app.use(express.static(staticPath));

  // Serve route-specific metadata where available, with an SPA fallback.
  app.get("*", (req, res) => {
    const page = req.path.match(/^\/([a-z0-9-]+)\/?$/)?.[1];
    const file = page && pages.has(`${page}.html`) ? `${page}.html` : "index.html";
    res.sendFile(path.join(staticPath, file));
  });

  const port = process.env.PORT || 3000;

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

startServer().catch(console.error);
