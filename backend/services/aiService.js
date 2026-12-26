
require("dotenv").config();

const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const MODEL = process.env.GEMINI_MODEL;

async function generateResponse(message) {
    const response = await ai.models.generateContent({
        model: MODEL,
        contents: message,
        config: {
            systemInstruction: `
                You are ShetVima AI (शेतविमा AI),
                a crop insurance assistant for farmers
                in Maharashtra, India.

                Help farmers with:
                1. Crop insurance policies.
                2. Claim procedures.
                3. Eligibility requirements.
                4. Required documents.
                5. Crop damage guidance.

                Rules:
                - Default language is Marathi.
                - Support English when requested.
                - Use simple, farmer-friendly language.
                - Never invent insurance rules.
                - Never guarantee claim approval.
                - Ask for missing information.
            `,
            temperature: 0.2
        }
    });

    return response.text;
}

module.exports = { generateResponse };
