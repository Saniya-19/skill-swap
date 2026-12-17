import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Always load server/.env, regardless of the process working directory.
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const required = [
  "PORT",
  "NODE_ENV",
  "MONGO_URI",
  "CLIENT_URL",
  "JWT_ACCESS_SECRET",
  "JWT_REFRESH_SECRET",
  "JWT_ACCESS_EXPIRES",
  "JWT_REFRESH_EXPIRES",
];

const missing = required.filter((key) => {
  const value = process.env[key];
  return value === undefined || String(value).trim() === "";
});

if (missing.length > 0) {
  console.error(
    `Missing required environment variable${missing.length > 1 ? "s" : ""}: ${missing.join(", ")}.\n` +
      "Copy server/.env.example to server/.env and set every value, then start the server again."
  );
  process.exit(1);
}

const port = Number(process.env.PORT);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error(
    `Invalid PORT "${process.env.PORT}". PORT must be an integer between 1 and 65535.`
  );
  process.exit(1);
}

const DURATION_UNITS_MS = {
  s: 1000,
  m: 60 * 1000,
  h: 60 * 60 * 1000,
  d: 24 * 60 * 60 * 1000,
};

const parseDurationMs = (name, value) => {
  const match = /^(\d+)([smhd])$/.exec(value);
  if (!match) {
    console.error(
      `Invalid ${name} "${value}". Use a duration like 15m or 7d.`
    );
    process.exit(1);
  }

  const amount = Number(match[1]);
  if (amount < 1) {
    console.error(`Invalid ${name} "${value}". Duration must be at least 1.`);
    process.exit(1);
  }

  return amount * DURATION_UNITS_MS[match[2]];
};

const jwtAccessSecret = process.env.JWT_ACCESS_SECRET.trim();
const jwtRefreshSecret = process.env.JWT_REFRESH_SECRET.trim();

if (jwtAccessSecret === jwtRefreshSecret) {
  console.error(
    "JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be different values."
  );
  process.exit(1);
}

const jwtAccessExpires = process.env.JWT_ACCESS_EXPIRES.trim();
const jwtRefreshExpires = process.env.JWT_REFRESH_EXPIRES.trim();

const config = Object.freeze({
  port,
  nodeEnv: process.env.NODE_ENV.trim(),
  mongoUri: process.env.MONGO_URI.trim(),
  clientUrl: process.env.CLIENT_URL.trim(),
  jwtAccessSecret,
  jwtRefreshSecret,
  jwtAccessExpires,
  jwtRefreshExpires,
  jwtRefreshMaxAgeMs: parseDurationMs("JWT_REFRESH_EXPIRES", jwtRefreshExpires),
});

parseDurationMs("JWT_ACCESS_EXPIRES", jwtAccessExpires);

export default config;
