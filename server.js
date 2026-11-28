const express = require("express");
const path = require("node:path");

const app = express();
const projectRoot = __dirname;
const publicRoot = path.join(projectRoot, "public");
const host = process.env.HOST || "localhost";
const port = Number(process.env.PORT) || 3000;

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.get("/", (_request, response) => {
  response.sendFile(path.join(publicRoot, "html", "index.html"));
});

app.get(["/index.html", "/html/index.html"], (_request, response) => {
  response.redirect("/");
});

app.use(express.static(publicRoot));
app.use(express.static(path.join(publicRoot, "html")));

const server = app.listen(port, host, () => {
  console.log(`Site: http://${host}:${port}`);
});

server.on("error", (error) => {
  console.error("Could not start the local site server.", error);
  process.exitCode = 1;
});
