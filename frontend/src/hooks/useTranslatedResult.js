
import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { translateText } from "../services/api";

export default function useTranslatedResult(
    originalText,
    originalLanguage
) {
    const { i18n } = useTranslation();

    const targetLanguage =
        i18n.language === "en" ? "en" : "mr";

    const cacheRef = useRef(new Map());

    const [translation, setTranslation] = useState(null);

    const cacheKey = JSON.stringify([
        originalText,
        originalLanguage,
        targetLanguage
    ]);

    const needsTranslation = Boolean(
        originalText &&
        originalLanguage &&
        originalLanguage !== targetLanguage
    );

    useEffect(() => {
        if (!needsTranslation) return;

        let active = true;

        const runTranslation = async () => {
            try {
                let translatedText =
                    cacheRef.current.get(cacheKey);

                if (!translatedText) {
                    const data = await translateText(
                        originalText,
                        targetLanguage
                    );

                    if (
                        !data.success ||
                        typeof data.translation !== "string" ||
                        !data.translation.trim()
                    ) {
                        throw new Error("Translation failed");
                    }

                    translatedText = data.translation;

                    if (cacheRef.current.size >= 30) {
                        cacheRef.current.clear();
                    }

                    cacheRef.current.set(
                        cacheKey,
                        translatedText
                    );
                }

                if (active) {
                    setTranslation({
                        key: cacheKey,
                        text: translatedText,
                        error: false
                    });
                }

            } catch {
                if (active) {
                    setTranslation({
                        key: cacheKey,
                        text: originalText,
                        error: true
                    });
                }
            }
        };

        Promise.resolve().then(() => {
            if (active) {
                runTranslation();
            }
        });

        return () => {
            active = false;
        };

    }, [
        originalText,
        targetLanguage,
        cacheKey,
        needsTranslation
    ]);

    const currentTranslation =
        translation?.key === cacheKey
            ? translation
            : null;

    const translating =
        needsTranslation && !currentTranslation;

    const translationError =
        needsTranslation &&
        Boolean(currentTranslation?.error);

    const translatedResult = needsTranslation
        ? currentTranslation?.text || originalText
        : originalText;

    return {
        translatedResult,
        translating,
        translationError
    };
}
