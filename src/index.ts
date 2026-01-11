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
  await redisL1.quit();
  await redisL2.quit();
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

const redisL1 = createClient({
  socket: {
    host: process.env.REDIS_L1_HOST || "localhost",
    port: parseInt(process.env.REDIS_L1_PORT || "6379"),
  },
});

const redisL2 = createClient({
  socket: {
    host: process.env.REDIS_L2_HOST || "localhost",
    port: parseInt(process.env.REDIS_L2_PORT || "6379"),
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
  await redisL1.connect();
  console.log("Redis L1 connected");
} catch (err) {
  console.error("Failed to connect to Redis L1:", err);
  process.exit(1);
}

try {
  await redisL2.connect();
  console.log("Redis L2 connected");
} catch (err) {
  console.error("Failed to connect to Redis L2:", err);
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

    await redisL2.set(shortCode, url);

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

    const cachedL1 = await redisL1.get(shortCode);
    if (cachedL1) {
      return res.redirect(cachedL1);
    }

    const cachedL2 = await redisL2.get(shortCode);
    let url: string;
    if (cachedL2) {
      url = cachedL2;
    } else {
      const result = await db.query(
        "SELECT long_url FROM urls WHERE short_code = $1",
        [shortCode],
      );
      if (result.rows.length === 0)
        return res.status(404).json({ error: "Not found" });
      url = result.rows[0].long_url;
      await redisL2.set(shortCode, url);
    }

    await redisL1.set(shortCode, url, { EX: 300 });
    res.redirect(url);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
