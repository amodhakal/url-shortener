import express from "express";
import { Client } from "pg";
import { createClient } from "redis";
import { nanoid } from "nanoid";

const app = express();
app.use(express.json());

function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

const shutdown = async () => {
  console.log("Shutting down gracefully...");
  await db.end();
  await redis.quit();
  process.exit(0);
};

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);

process.on(
  "unhandledRejection",
  (reason: unknown, promise: Promise<unknown>) => {
    console.error("Unhandled Rejection at:", promise, "reason:", reason);
  },
);

const db = new Client({
  host: process.env.DB_HOST || "localhost",
  port: parseInt(process.env.DB_PORT || "5432"),
  user: process.env.DB_USER || "user",
  password: process.env.DB_PASSWORD || "password",
  database: process.env.DB_NAME || "urlshortener",
});

const redis = createClient({
  socket: {
    host: process.env.REDIS_HOST || "localhost",
    port: parseInt(process.env.REDIS_PORT || "6379"),
  },
});

try {
  await db.connect();
  console.log("PostgreSQL connected");
} catch (err) {
  console.error("Failed to connect to PostgreSQL:", err);
  process.exit(1);
}

try {
  await redis.connect();
  console.log("Redis connected");
} catch (err) {
  console.error("Failed to connect to Redis:", err);
  process.exit(1);
}

app.post("/shorten", async (req, res) => {
  try {
    const { url } = req.body;
    if (!url) return res.status(400).json({ error: "URL required" });
    if (!isValidUrl(url))
      return res.status(400).json({ error: "Invalid URL format" });

    const shortCode = nanoid(8);

    await db.query("INSERT INTO urls (short_code, long_url) VALUES ($1, $2)", [
      shortCode,
      url,
    ]);

    await redis.set(shortCode, url, { EX: 300 });

    res.json({
      shortUrl: `${process.env.BASE_URL || "http://localhost:3000"}/${shortCode}`,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.get("/:shortCode", async (req, res) => {
  try {
    const { shortCode } = req.params;
    if (shortCode.length > 10)
      return res.status(400).json({ error: "Invalid short code" });

    const cached = await redis.get(shortCode);
    let url: string;
    if (cached) {
      url = cached;
    } else {
      const result = await db.query(
        "SELECT long_url FROM urls WHERE short_code = $1",
        [shortCode],
      );
      if (result.rows.length === 0)
        return res.status(404).json({ error: "Not found" });
      url = result.rows[0].long_url;
      await redis.set(shortCode, url, { EX: 300 });
    }

    res.redirect(url);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
