
import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
    timeout: 120000
});

export const sendMessage = async (message, language) => {
    const response = await api.post("/agent/chat", {
        message,
        language
    });

    return response.data;
};

export const generateVoice = async (text, language = "mr") => {
    const response = await api.post(
        "/tts/speak",
        { text, language },
        { responseType: "blob" }
    );

    return response.data;
};

export const analyzePolicy = async (file, language = "mr") => {
    const formData = new FormData();

    formData.append("policy", file);
    formData.append("language", language);

    const response = await api.post(
        "/policy/analyze",
        formData
    );

    return response.data;
};

export const analyzeDamage = async (
    file,
    crop = "",
    district = "",
    language = "mr"
) => {
    const formData = new FormData();

    formData.append("image", file);
    formData.append("crop", crop);
    formData.append("district", district);
    formData.append("language", language);

    const response = await api.post(
        "/damage/analyze",
        formData
    );

    return response.data;
};

export const translateText = async (text, language = "mr") => {
    const response = await api.post(
        "/translation/translate",
        { text, language }
    );

    return response.data;
};

export const checkEligibility = async (details) => {
    const response = await api.post(
        "/eligibility/check",
        details
    );

    return response.data;
};

export default api;
