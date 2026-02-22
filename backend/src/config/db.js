const mysql = require("mysql2/promise");

function normalizeEnvValue(value) {
  if (typeof value !== "string") return value;
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

const pool = mysql.createPool({
  host: normalizeEnvValue(process.env.DB_HOST) || "localhost",
  port: Number(process.env.DB_PORT || 3306),
  user: normalizeEnvValue(process.env.DB_USER) || "root",
  password: normalizeEnvValue(process.env.DB_PASSWORD) || "",
  database: normalizeEnvValue(process.env.DB_NAME) || "patna_cab_service",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

module.exports = pool;
