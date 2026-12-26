
const express = require("express");
const multer = require("multer");

const {
    analyzePolicy
} = require("../services/policyService");

const router = express.Router();

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 10 * 1024 * 1024,
        files: 1
    },
    fileFilter: (req, file, cb) => {
        if (file.mimetype !== "application/pdf") {
            return cb(new Error("Only PDF files are allowed."));
        }

        cb(null, true);
    }
});

router.post("/analyze", (req, res) => {
    upload.single("policy")(req, res, async (error) => {
        if (error) {
            return res.status(400).json({
                success: false,
                error: error.message
            });
        }

        try {
            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    error: "Please upload a PDF policy."
                });
            }

            if (
                req.file.buffer
                    .subarray(0, 5)
                    .toString() !== "%PDF-"
            ) {
                return res.status(400).json({
                    success: false,
                    error: "Invalid PDF file."
                });
            }

            const language = req.body.language || "mr";

            if (!["mr", "en"].includes(language)) {
                return res.status(400).json({
                    success: false,
                    error: "Unsupported language."
                });
            }

            const startTime = Date.now();

            const result = await analyzePolicy(
                req.file.buffer,
                language
            );

            return res.json({
                ...result,
                responseTime: Date.now() - startTime
            });

        } catch (error) {
            console.error("[POLICY ERROR]", error.message);

            return res.status(500).json({
                success: false,
                error: "Unable to analyze the policy."
            });
        }
    });
});

module.exports = router;
