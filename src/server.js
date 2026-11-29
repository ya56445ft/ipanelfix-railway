import "dotenv/config";
import express from "express";
import helmet from "helmet";
import pg from "pg";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const PORT = Number(process.env.PORT || 3000);
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const pool = process.env.DATABASE_URL
  ? new pg.Pool({
      connectionString: process.env.DATABASE_URL,
      // Railway PostgreSQL connections generally use the private network.
      // If your provider requires TLS, configure PGSSL=true.
      ssl: process.env.PGSSL === "true"
        ? { rejectUnauthorized: false }
        : undefined
    })
  : null;

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:"],
      connectSrc: ["'self'"]
    }
  }
}));
app.use(express.json({ limit: "32kb" }));
app.use(express.static(path.join(__dirname, "../public")));

const protocols = [
  { id: "vless", name: "VLESS", port: 443, transport: "TCP / TLS" },
  { id: "vmess", name: "VMess", port: 8443, transport: "TCP / TLS" },
  { id: "trojan", name: "Trojan", port: 2053, transport: "TCP / TLS" },
  { id: "shadowsocks", name: "Shadowsocks", port: 8388, transport: "TCP" },
  { id: "socks5", name: "SOCKS5", port: 1080, transport: "TCP" },
  { id: "http", name: "HTTP", port: 8080, transport: "TCP" },
  { id: "websocket", name: "WebSocket (WS)", port: 8444, transport: "WS" },
  { id: "xhttp", name: "XHTTP", port: 8445, transport: "XHTTP" },
  { id: "httpupgrade", name: "HTTPUpgrade", port: 8446, transport: "HTTPUpgrade" },
  { id: "grpc", name: "gRPC", port: 8447, transport: "gRPC" }
];

app.get("/api/health", async (_req, res) => {
  let database = "not_configured";
  if (pool) {
    try {
      await pool.query("SELECT 1");
      database = "connected";
    } catch {
      database = "disconnected";
    }
  }
  const ok = database === "connected";
  res.status(ok ? 200 : 503).json({
    status: ok ? "online" : "degraded",
    application: "Xray iOS Panel",
    database
  });
});

app.get("/api/protocols", (_req, res) => {
  res.json(protocols);
});

app.get("/api/summary", async (_req, res) => {
  if (!pool) {
    return res.json({
      protocolCount: protocols.length,
      configuredCount: 0,
      database: "not_configured"
    });
  }
  try {
    const result = await pool.query(
      "SELECT COUNT(*)::int AS count FROM protocol_settings"
    );
    res.json({
      protocolCount: protocols.length,
      configuredCount: result.rows[0].count,
      database: "connected"
    });
  } catch {
    res.status(503).json({ error: "Database is not initialized." });
  }
});

app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api/")) {
    return res.status(404).json({ error: "API route not found." });
  }
  res.sendFile(path.join(__dirname, "../public/index.html"), (err) => {
    if (err) next(err);
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Xray iOS Panel listening on ${PORT}`);
});

process.on("SIGTERM", async () => {
  if (pool) await pool.end();
  process.exit(0);
});
