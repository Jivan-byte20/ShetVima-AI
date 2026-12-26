
const express = require("express");
const { generateSpeech } = require("../services/ttsService");

const router = express.Router();

router.post("/speak", async (req, res) => {
    try {
        const { text, language = "mr" } = req.body;

        if (typeof text !== "string" || !text.trim()) {
            return res.status(400).json({
                success: false,
                message: "Text is required."
            });
        }

        if (!["mr", "en"].includes(language)) {
            return res.status(400).json({
                success: false,
                message: "Unsupported language."
            });
        }

        if (text.length > 5000) {
            return res.status(400).json({
                success: false,
                message: "Text exceeds the maximum length."
            });
        }

        const cleanText = text
            .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
            .replace(/[*#_`]/g, "")
            .replace(/\s+/g, " ")
            .trim();

        if (!cleanText) {
            return res.status(400).json({
                success: false,
                message: "No readable text provided."
            });
        }

        const audio = await generateSpeech(cleanText, language);

        res.set({
            "Content-Type": "audio/mpeg",
            "Content-Length": audio.length,
            "Cache-Control": "no-store"
        });

        return res.send(audio);

    } catch (error) {
        console.error("[TTS ERROR]", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to generate speech."
        });
    }
});

module.exports = router;
