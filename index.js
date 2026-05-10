const express = require("express");
const cors = require("cors");
const axios = require("axios");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Groq TTS server running 🚀");
});

// 🔊 TTS endpoint
app.post("/tts", async (req, res) => {
  try {
    const { text, voice } = req.body;

    if (!text) {
      return res.status(400).json({ error: "Missing text" });
    }

    const response = await axios.post(
      "https://api.groq.com/openai/v1/audio/speech",
      {
        model: "playai-tts", // Groq TTS model
        input: text,
        voice: voice || "alloy"
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
          "Content-Type": "application/json"
        },
        responseType: "arraybuffer" // important for audio
      }
    );

    // Convert audio buffer to base64
    const audioBase64 = Buffer.from(response.data, "binary").toString("base64");

    res.json({
      success: true,
      audio: audioBase64
    });

  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).json({ error: "TTS failed" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
