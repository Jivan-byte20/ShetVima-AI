
const express = require("express");

const {
    translateText
} = require("../services/translationService");

const router = express.Router();

router.post("/translate", async (req, res) => {
    try {
        const { text, language } = req.body;

        if (
            typeof text !== "string" ||
            !text.trim()
        ) {
            return res.status(400).json({
                success: false,
                error: "Text is required."
            });
        }

        if (!["mr", "en"].includes(language)) {
            return res.status(400).json({
                success: false,
                error: "Invalid language."
            });
        }

        if (text.length > 30000) {
            return res.status(400).json({
                success: false,
                error: "Text exceeds the allowed limit."
            });
        }

        const startTime = Date.now();

        const result = await translateText(
            text,
            language
        );

        return res.json({
            ...result,
            responseTime: Date.now() - startTime
        });

    } catch (error) {
        console.error(
            "[TRANSLATION ERROR]",
            error.message
        );

        return res.status(500).json({
            success: false,
            error: "Unable to translate the text."
        });
    }
});

module.exports = router;
