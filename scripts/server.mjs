import { createServer } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";

const root = resolve("public");
const projectRoot = resolve(".");
const preferredPort = Number(process.env.PORT || 4173);

const types = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8"
};

function sendFile(response, path) {
  response.writeHead(200, { "content-type": types[extname(path)] || "application/octet-stream" });
  createReadStream(path).pipe(response);
}

const server = createServer((request, response) => {
  const port = server.address()?.port || preferredPort;
  const url = new URL(request.url, `http://localhost:${port}`);
  const base = url.pathname.startsWith("/src/") ? projectRoot : root;
  const requested = normalize(url.pathname === "/" ? "/index.html" : url.pathname);
  const filePath = resolve(join(base, requested));
  if (!filePath.startsWith(base) || !existsSync(filePath) || !statSync(filePath).isFile()) {
    response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    response.end("Not found");
    return;
  }
  sendFile(response, filePath);
});

function listen(port) {
  server.once("error", (error) => {
    if (error.code === "EADDRINUSE" && !process.env.PORT) {
      listen(port + 1);
      return;
    }
    throw error;
  });
  server.listen(port, () => {
    console.log(`App Compiler Demo running at http://localhost:${server.address().port}`);
  });
}

listen(preferredPort);
