
const express = require("express");
const { runAgent } = require("../services/agentService");

const router = express.Router();

router.post("/chat", async (req, res) => {
    try {
        const { message, language = "mr" } = req.body || {};

        if (
            typeof message !== "string" ||
            !message.trim() ||
            message.length > 5000
        ) {
            return res.status(400).json({
                success: false,
                error: "A valid message is required."
            });
        }

        if (!["mr", "en"].includes(language)) {
            return res.status(400).json({
                success: false,
                error: "Unsupported language."
            });
        }

        const startTime = Date.now();

        const result = await runAgent(
            message.trim(),
            language
        );

        return res.json({
            ...result,
            responseTime: Date.now() - startTime
        });

    } catch (error) {
        console.error("[AGENT ERROR]", error.message);

        return res.status(500).json({
            success: false,
            error: "Unable to process your request."
        });
    }
});

module.exports = router;
