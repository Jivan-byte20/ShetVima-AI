
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const agentRoutes = require("./routes/agentRoutes");
const policyRoutes = require("./routes/policyRoutes");
const damageRoutes = require("./routes/damageRoutes");
const ttsRoutes = require("./routes/ttsRoutes");
const translationRoutes = require("./routes/translationRoutes");
const eligibilityRoutes = require("./routes/eligibilityRoutes");

const app = express();

const PORT = process.env.PORT || 5000;

const allowedOrigins = [
    "http://localhost:5173",
    ...(process.env.FRONTEND_URL || "")
        .split(",")
        .map((url) => url.trim().replace(/\/$/, ""))
        .filter(Boolean)
];

app.disable("x-powered-by");

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(new Error("Origin not allowed"));
    }
}));

app.use(express.json({ limit: "1mb" }));

app.get("/", (req, res) => {
    res.json({
        success: true,
        project: "ShetVima AI",
        status: "running"
    });
});

app.get("/api/health", (req, res) => {
    res.json({
        status: "healthy",
        timestamp: new Date().toISOString()
    });
});

app.use("/api/agent", agentRoutes);
app.use("/api/policy", policyRoutes);
app.use("/api/damage", damageRoutes);
app.use("/api/tts", ttsRoutes);
app.use("/api/translation", translationRoutes);
app.use("/api/eligibility", eligibilityRoutes);

app.use((error, req, res, next) => {
    console.error(error.message);

    res.status(error.status || 500).json({
        success: false,
        error: "Request could not be processed."
    });
});

app.listen(PORT, "0.0.0.0", () => {
    console.log(
        `ShetVima AI Backend running on port ${PORT}`
    );
});
