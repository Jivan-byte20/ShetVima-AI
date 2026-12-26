
const express = require("express");
const multer = require("multer");

const {
    analyzeDamage
} = require("../services/damageService");

const router = express.Router();

const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp"
];

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 10 * 1024 * 1024,
        files: 1
    },
    fileFilter: (req, file, cb) => {
        if (!allowedTypes.includes(file.mimetype)) {
            return cb(
                new Error("Only JPG, PNG and WEBP images are allowed.")
            );
        }

        cb(null, true);
    }
});

router.post("/analyze", (req, res) => {
    upload.single("image")(req, res, async (error) => {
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
                    error: "Please upload a crop damage image."
                });
            }

            const {
                language = "mr",
                crop = "",
                district = ""
            } = req.body;

            if (!["mr", "en"].includes(language)) {
                return res.status(400).json({
                    success: false,
                    error: "Unsupported language."
                });
            }

            const startTime = Date.now();

            const result = await analyzeDamage(
                req.file.buffer,
                req.file.mimetype,
                language,
                crop,
                district
            );

            return res.json({
                ...result,
                responseTime: Date.now() - startTime
            });

        } catch (error) {
            console.error("[DAMAGE ERROR]", error.message);

            return res.status(500).json({
                success: false,
                error: "Unable to analyze the crop image."
            });
        }
    });
});

module.exports = router;
