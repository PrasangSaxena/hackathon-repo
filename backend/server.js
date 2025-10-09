import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fetch from "node-fetch"; // if needed for external requests

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// ✅ Example: Endpoint for Google Maps requests
app.get("/api/maps", async (req, res) => {
  const { lat, lng } = req.query;
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;

  try {
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${apiKey}`
    );
    const data = await response.json();
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Google Maps request failed" });
  }
});

// ✅ Example: Endpoint for Supabase (if you use server functions)
app.get("/api/supabase-info", (req, res) => {
  res.json({
    supabaseUrl: process.env.SUPABASE_URL,
    // ⚠️ DO NOT send the API key to frontend unless it's the "anon" public key.
  });
});

app.listen(5000, () => console.log("✅ Backend running at http://localhost:5000"));
