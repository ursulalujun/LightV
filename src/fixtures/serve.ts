import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL(".", import.meta.url));

const mimeByExt: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8"
};

export async function startFixtureServer(port = 4173): Promise<{ port: number; close(): Promise<void> }> {
  const server = createServer(async (req, res) => {
    const rawUrl = req.url ?? "/";
    const pathname = rawUrl === "/" ? "/index.html" : rawUrl;
    const clean = pathname.split("?")[0] ?? "/index.html";
    const filePath = join(here, clean);
    try {
      const body = await readFile(filePath);
      res.writeHead(200, {
        "content-type": mimeByExt[extname(filePath)] ?? "text/plain; charset=utf-8"
      });
      res.end(body);
    } catch {
      res.writeHead(404);
      res.end("not found");
    }
  });

  await new Promise<void>((resolve) => server.listen(port, resolve));
  return {
    port,
    async close() {
      await new Promise<void>((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())));
    }
  };
}
