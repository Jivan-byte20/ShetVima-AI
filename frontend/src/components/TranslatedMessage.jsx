
import { useTranslation } from "react-i18next";
import ReactMarkdown from "react-markdown";
import { LoaderCircle } from "lucide-react";
import useTranslatedResult from "../hooks/useTranslatedResult";

export default function TranslatedMessage({
    text,
    language
}) {
    const { i18n } = useTranslation();
    const mr = i18n.language !== "en";

    const {
        translatedResult,
        translating,
        translationError
    } = useTranslatedResult(text, language);

    if (translating) {
        return (
            <div className="flex items-center gap-2 text-sm text-green-700">
                <LoaderCircle
                    size={18}
                    className="animate-spin"
                />

                {mr
                    ? "भाषांतर होत आहे..."
                    : "Translating response..."}
            </div>
        );
    }

    return (
        <div>
            {translationError && (
                <p className="mb-3 text-sm text-amber-700">
                    {mr
                        ? "भाषांतर उपलब्ध नाही. मूळ उत्तर दाखवले आहे."
                        : "Translation unavailable. Showing original response."}
                </p>
            )}

            <ReactMarkdown>
                {translatedResult}
            </ReactMarkdown>
        </div>
    );
}
