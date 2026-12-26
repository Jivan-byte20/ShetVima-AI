
const express = require("express");
const {
    assessEligibility
} = require("../services/eligibilityService");

const router = express.Router();

router.post("/check", (req, res) => {
    try {
        const {
            mode,
            crop,
            district,
            taluka,
            season,
            year,
            farmerType,
            area,
            insured = null,
            policyActive = null,
            damageType = "",
            language = "mr"
        } = req.body;

        if (!["enrollment", "claim"].includes(mode)) {
            return res.status(400).json({
                success: false,
                error: "Invalid assessment mode."
            });
        }

        if (!["mr", "en"].includes(language)) {
            return res.status(400).json({
                success: false,
                error: "Invalid language."
            });
        }

        const fields = [
            crop,
            district,
            taluka,
            season,
            farmerType,
            damageType
        ];

        if (
            fields.some(
                (value) =>
                    value !== undefined &&
                    (
                        typeof value !== "string" ||
                        value.length > 150
                    )
            )
        ) {
            return res.status(400).json({
                success: false,
                error: "Invalid input fields."
            });
        }

        if (
            ![true, false, null].includes(insured) ||
            ![true, false, null].includes(policyActive)
        ) {
            return res.status(400).json({
                success: false,
                error: "Invalid insurance details."
            });
        }

        if (
            area !== undefined &&
            area !== "" &&
            (
                !Number.isFinite(Number(area)) ||
                Number(area) <= 0
            )
        ) {
            return res.status(400).json({
                success: false,
                error: "Invalid cultivation area."
            });
        }

        if (
            year !== undefined &&
            year !== "" &&
            (
                !Number.isInteger(Number(year)) ||
                Number(year) < 2000 ||
                Number(year) > 2100
            )
        ) {
            return res.status(400).json({
                success: false,
                error: "Invalid year."
            });
        }

        const startTime = Date.now();

        const result = assessEligibility({
            mode,
            crop: crop?.trim(),
            district: district?.trim(),
            taluka: taluka?.trim(),
            season: season?.trim(),
            year,
            farmerType: farmerType?.trim(),
            area,
            insured,
            policyActive,
            damageType: damageType.trim()
        });

        return res.json({
            success: true,
            language,
            result,
            responseTime: Date.now() - startTime
        });

    } catch (error) {
        console.error(
            "[ELIGIBILITY ERROR]",
            error.message
        );

        return res.status(500).json({
            success: false,
            error: "Unable to assess eligibility."
        });
    }
});

module.exports = router;
