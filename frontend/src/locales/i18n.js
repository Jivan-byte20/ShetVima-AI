
import i18n from "i18next";
import { initReactI18next } from "react-i18next";

const resources = {
    mr: {
        translation: {
            home: "मुख्यपृष्ठ",
            assistant: "AI सहाय्यक",
            policy: "विमा पॉलिसी",
            damage: "पीक नुकसान",
            eligibility: "पात्रता तपासा",
            tagline: "तुमच्या कष्टाचा, तुमच्या हक्काचा साथीदार.",
            brand: "शेतविमा AI"
        }
    },
    en: {
        translation: {
            home: "Home",
            assistant: "AI Assistant",
            policy: "Insurance Policy",
            damage: "Crop Damage",
            eligibility: "Check Eligibility",
            tagline: "Supporting your hard work. Protecting your rights.",
            brand: "ShetVima AI"
        }
    }
};

const savedLanguage = localStorage.getItem("shetvima-language");

i18n.use(initReactI18next).init({
    resources,
    lng: savedLanguage === "en" ? "en" : "mr",
    fallbackLng: "mr",
    interpolation: {
        escapeValue: false
    }
});

export default i18n;
