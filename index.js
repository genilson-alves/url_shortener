import express from "express";
import sqlite3 from "sqlite3";
import { nanoid } from "nanoid";

const app = express();
const port = 3000;

app.use(express.json());

const db = new sqlite3.Database("./database.db", (err) => {
  if (err) {
    console.error("Error opening database" + err.message);
  } else {
    // Create the urls table if it doesn't exists
    db.run(
      "CREATE TABLE IF NOT EXISTS urls (id TEXT PRIMARY KEY, original_url TEXT NOT NULL)"
    );
  }
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});

// Endpoint to create a short URL
app.post("/api/shorten", (req, res) => {
  const { originalUrl } = req.body;

  if (!originalUrl) {
    return res.status(400).json({ error: "originalURL is required" });
  }

  // Generate an unique short ID that will be used as the shortened URL
  const shortId = nanoid(7);
  const sql = "INSERT INTO urls (id, original_url) VALUES (?, ?)";

  db.run(sql, [shortId, originalUrl], (err) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    // Gives the newly created short URL
    res.json({
      shortUrl: `http://localhost:${port}/${shortId}`,
    });
  });
});

// Endpoint to redirect the user to the original URL
app.get("/:shortId", (req, res) => {
  const { shortId } = req.params;
  const sql = "SELECT original_url FROM urls WHERE id = ?";

  db.get(sql, [shortId], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (row) {
      // If the URL is found, redirect the user
      res.redirect(row.original_url);
    } else {
      // If the not found will send a 404
      res.status(404).json({ error: "URL not found" });
    }
  });
});
