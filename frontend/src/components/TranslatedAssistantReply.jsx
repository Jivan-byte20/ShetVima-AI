
import { useTranslation } from "react-i18next";
import ReactMarkdown from "react-markdown";
import {
    LoaderCircle,
    Volume2,
    Square,
    Copy,
    Check
} from "lucide-react";
import useTranslatedResult from "../hooks/useTranslatedResult";

export default function TranslatedAssistantReply({
    message,
    speaking,
    voiceLoading,
    copied,
    onSpeak,
    onCopy
}) {
    const { i18n } = useTranslation();

    const mr = i18n.language !== "en";
    const language = mr ? "mr" : "en";

    const {
        translatedResult,
        translating,
        translationError
    } = useTranslatedResult(
        message.content,
        message.language
    );

    const currentMessage = {
        ...message,
        content: translatedResult,
        language: translationError
            ? message.language
            : language
    };

    const unavailable =
        translating || translationError;

    return (
        <>
            {translating ? (
                <div className="flex items-center gap-2 text-sm text-green-700">
                    <LoaderCircle
                        size={18}
                        className="animate-spin"
                    />

                    {mr
                        ? "भाषांतर होत आहे..."
                        : "Translating response..."}
                </div>
            ) : (
                <>
                    {translationError && (
                        <p className="mb-3 text-sm text-amber-700">
                            {mr
                                ? "भाषांतर उपलब्ध नाही. मूळ उत्तर:"
                                : "Translation unavailable. Original response:"}
                        </p>
                    )}

                    <ReactMarkdown>
                        {translatedResult}
                    </ReactMarkdown>
                </>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-green-200 pt-3">

                <button
                    type="button"
                    disabled={unavailable}
                    onClick={() => onSpeak(currentMessage)}
                    className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-green-800 transition hover:bg-green-100 disabled:opacity-40"
                >
                    {voiceLoading === message.id ? (
                        <LoaderCircle
                            size={16}
                            className="animate-spin"
                        />
                    ) : speaking === message.id ? (
                        <Square size={16} />
                    ) : (
                        <Volume2 size={16} />
                    )}

                    {voiceLoading === message.id
                        ? mr
                            ? "आवाज तयार होत आहे..."
                            : "Generating audio..."
                        : speaking === message.id
                            ? mr
                                ? "थांबवा"
                                : "Stop"
                            : mr
                                ? "उत्तर ऐका"
                                : "Listen"}
                </button>

                <button
                    type="button"
                    disabled={unavailable}
                    onClick={() => onCopy(currentMessage)}
                    className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-green-800 transition hover:bg-green-100 disabled:opacity-40"
                >
                    {copied === message.id ? (
                        <Check size={16} />
                    ) : (
                        <Copy size={16} />
                    )}

                    {copied === message.id
                        ? mr
                            ? "कॉपी झाले"
                            : "Copied"
                        : mr
                            ? "कॉपी करा"
                            : "Copy"}
                </button>

            </div>
        </>
    );
}
