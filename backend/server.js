const http = require("http");
const fs = require("fs");
const path = require("path");

let PORT = 3000;
const dataFile = path.join(__dirname, "scores.json");

// Initialize scores.json
if (!fs.existsSync(dataFile)) {
  fs.writeFileSync(dataFile, JSON.stringify([], null, 2));
}

// Read scores
function readScores() {
  try {
    const data = fs.readFileSync(dataFile, "utf-8");
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

// Write scores
function writeScores(scores) {
  try { fs.writeFileSync(dataFile, JSON.stringify(scores, null, 2)); }
  catch (err) { console.error(err); }
}

// HTTP server
const server = http.createServer((req, res) => {
  const { method, url } = req;

  //  CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  if (method === "GET" && url === "/scores") {
    const scores = readScores();
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify(scores));
  } 
  else if (method === "POST" && url === "/scores") {
    let body = "";
    req.on("data", chunk => body += chunk);
    req.on("end", () => {
      try {
        const { game, player, score } = JSON.parse(body);
        if (!game || !player || typeof score !== "number") {
          res.writeHead(400, { "Content-Type": "application/json" });
          return res.end(JSON.stringify({ error: "Invalid input" }));
        }
        const scores = readScores();
        const newScore = { id: Date.now().toString(), game: game.toLowerCase(), player, score };
        scores.push(newScore);
        writeScores(scores);
        res.writeHead(201, { "Content-Type": "application/json" });
        res.end(JSON.stringify(newScore));
      } catch {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Invalid JSON" }));
      }
    });
  } 
  else {
    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Route not found" }));
  }
});

// Auto port fallback
function startServer(port) {
  server.listen(port, () => console.log(` Server running on http://localhost:${port}`));
  server.on("error", err => {
    if (err.code === "EADDRINUSE") {
      console.log(` Port ${port} in use, trying port ${port + 1}...`);
      startServer(port + 1);
    } else console.error(err);
  });
}

startServer(PORT);
