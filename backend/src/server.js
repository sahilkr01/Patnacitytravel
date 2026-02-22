require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const pool = require("./config/db");
const initDatabase = require("./config/initDatabase");
const publicRoutes = require("./routes/publicRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();
const PORT = Number(process.env.PORT || 5600);
const DB_RETRY_ATTEMPTS = Number(process.env.DB_RETRY_ATTEMPTS || 8);
const DB_RETRY_DELAY_MS = Number(process.env.DB_RETRY_DELAY_MS || 1500);
const FRONTEND_DIR = path.resolve(__dirname, "../../frontend");

const allowedOrigins = (process.env.FRONTEND_ORIGINS || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

function isTrustedLocalOrigin(origin) {
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
}

app.use(
  cors({
    origin(origin, callback) {
      if (
        !origin ||
        origin === "null" ||
        allowedOrigins.length === 0 ||
        allowedOrigins.includes(origin) ||
        isTrustedLocalOrigin(origin)
      ) {
        return callback(null, true);
      }
      return callback(new Error("CORS blocked: origin not allowed"));
    },
    methods: ["GET", "POST", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());

app.use("/api", publicRoutes);
app.use("/api/admin", adminRoutes);
app.use(express.static(FRONTEND_DIR));

app.use((req, res) => {
  if (req.path.startsWith("/api")) {
    return res.status(404).json({ message: "Route not found" });
  }
  return res.sendFile(path.join(FRONTEND_DIR, "index.html"));
});

app.use((error, req, res, next) => {
  if (error.message.startsWith("CORS blocked")) {
    return res.status(403).json({ message: error.message });
  }
  console.error("Unhandled server error:", error);
  return res.status(500).json({ message: "Internal server error" });
});

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function bootstrapDatabase() {
  let lastError = null;

  for (let attempt = 1; attempt <= DB_RETRY_ATTEMPTS; attempt += 1) {
    try {
      await initDatabase();
      await pool.query("SELECT 1");
      return;
    } catch (error) {
      lastError = error;
      const code = error.code || "UNKNOWN";
      console.error(
        `[startup] Database connection failed (attempt ${attempt}/${DB_RETRY_ATTEMPTS}) code=${code}`
      );
      if (attempt < DB_RETRY_ATTEMPTS) {
        await sleep(DB_RETRY_DELAY_MS);
      }
    }
  }

  throw lastError;
}

async function startServer() {
  try {
    await bootstrapDatabase();
    const server = app.listen(PORT, () => {
      console.log(`Backend server running on http://localhost:${PORT}`);
    });

    server.on("error", (error) => {
      if (error.code === "EADDRINUSE") {
        console.error(
          `[startup] Port ${PORT} is already in use. Stop the old backend process or change PORT in backend/.env`
        );
      } else {
        console.error("[startup] Server failed to listen:", error);
      }
      process.exit(1);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

startServer();
