const fs = require("node:fs");
const express = require("express");
const path = require("node:path");

const app = express();
const projectRoot = __dirname;
const publicRoot = path.join(projectRoot, "public");
const host = process.env.HOST || "localhost";
const port = Number(process.env.PORT) || 3000;
const liveReloadClients = new Set();

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.get("/__livereload", (request, response) => {
  response.set({
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive"
  });
  response.flushHeaders();
  response.write("retry: 1000\n\n");
  liveReloadClients.add(response);

  const heartbeat = setInterval(() => response.write(": keepalive\n\n"), 20000);
  request.on("close", () => {
    clearInterval(heartbeat);
    liveReloadClients.delete(response);
  });
});

app.get("/", (_request, response) => {
  response.sendFile(path.join(publicRoot, "html", "index.html"));
});

app.get(["/index.html", "/html/index.html"], (_request, response) => {
  response.redirect("/");
});

const staticOptions = {
  setHeaders(response, filePath) {
    if (/\.(html|css|js)$/i.test(filePath)) {
      response.setHeader("Cache-Control", "no-cache");
    }
  }
};

app.use(express.static(publicRoot, staticOptions));
app.use(express.static(path.join(publicRoot, "html"), staticOptions));

const server = app.listen(port, host, () => {
  console.log(`Site: http://${host}:${port}`);
});

let reloadTimer;
const fileWatcher = fs.watch(publicRoot, { recursive: true }, () => {
  clearTimeout(reloadTimer);
  reloadTimer = setTimeout(() => {
    for (const client of liveReloadClients) {
      client.write("data: reload\n\n");
    }
  }, 120);
});

fileWatcher.on("error", (error) => {
  console.error("Could not watch the public files for changes.", error);
});

server.on("error", (error) => {
  console.error("Could not start the local site server.", error);
  process.exitCode = 1;
});
