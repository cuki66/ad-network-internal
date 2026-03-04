import express from "express";
import axios from "axios";
import cors from "cors";
import { GITHUB_ADS_JSON, CACHE_DURATION_MS } from "./config.js";

const app = express();
app.use(cors());

let cachedAds = null;
let lastFetchTime = 0;

// -------------------------------
// API: STATUS SERVER
// -------------------------------
app.get("/api/ping", (req, res) => {
  res.json({ status: "ok", message: "Ad Network Server running" });
});

// -------------------------------
// API: LIST IKLAN
// -------------------------------
app.get("/api/ads", async (req, res) => {
  try {
    const now = Date.now();

    // gunakan cache jika belum kedaluwarsa
    if (cachedAds && now - lastFetchTime < CACHE_DURATION_MS) {
      return res.json({
        source: "cache",
        timestamp: lastFetchTime,
        ads: cachedAds,
      });
    }

    // fetch dari GitHub
    const response = await axios.get(GITHUB_ADS_JSON);

    cachedAds = response.data;
    lastFetchTime = now;

    res.json({
      source: "github",
      timestamp: lastFetchTime,
      ads: cachedAds,
    });
  } catch (error) {
    res.status(500).json({
      error: "Failed to fetch ads.json",
      details: error.message,
    });
  }
});

// -------------------------------
// JALANKAN SERVER
// -------------------------------
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Ad Network Server running on port ${PORT}`);
});
