import TranslatedAssistantReply from "../components/TranslatedAssistantReply";

import { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";

import {
    Bot,
    User,
    Mic,
    MicOff,
    Send,
    Trash2,
    LoaderCircle,
    Sparkles
} from "lucide-react";
import { sendMessage, generateVoice } from "../services/api";

export default function Assistant() {
    const { i18n } = useTranslation();
    const mr = i18n.language !== "en";

    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [listening, setListening] = useState(false);
    const [speaking, setSpeaking] = useState(null);
    const [voiceLoading, setVoiceLoading] = useState(null);
    const [error, setError] = useState("");
    const [copied, setCopied] = useState(null);

    const recognitionRef = useRef(null);
    const bottomRef = useRef(null);
    const chatRef = useRef(null);
    const audioRef = useRef(null);
    const audioUrlRef = useRef(null);
    const voiceRequestRef = useRef(0);
    const chatRequestRef = useRef(0);

    const suggestions = mr
        ? [
            "पीक विमा म्हणजे काय?",
            "अतिवृष्टीमुळे पिकाचे नुकसान झाले तर काय करावे?",
            "विमा दावा करण्यासाठी कोणती कागदपत्रे लागतात?",
            "पीक विम्यासाठी पात्रता कशी तपासावी?"
        ]
        : [
            "What is crop insurance?",
            "What should I do if heavy rain damages my crop?",
            "What documents are needed for an insurance claim?",
            "How can I check my crop insurance eligibility?"
        ];

    useEffect(() => {
        if (chatRef.current) {
            chatRef.current.scrollTop = chatRef.current.scrollHeight;
        }
    }, [messages, loading]);

    const releaseAudio = () => {
        if (audioRef.current) {
            audioRef.current.onended = null;
            audioRef.current.onerror = null;
            audioRef.current.pause();
            audioRef.current.src = "";
            audioRef.current = null;
        }

        if (audioUrlRef.current) {
            URL.revokeObjectURL(audioUrlRef.current);
            audioUrlRef.current = null;
        }
    };

    const stopVoice = () => {
        voiceRequestRef.current += 1;

        if ("speechSynthesis" in window) {
            window.speechSynthesis.cancel();
        }

        releaseAudio();
        setSpeaking(null);
        setVoiceLoading(null);
    };

    useEffect(() => {
        const handleLanguageChange = () => {
            voiceRequestRef.current += 1;

            if ("speechSynthesis" in window) {
                window.speechSynthesis.cancel();
            }

            releaseAudio();

            if (recognitionRef.current) {
                recognitionRef.current.abort();
                recognitionRef.current = null;
            }

            setSpeaking(null);
            setVoiceLoading(null);
            setListening(false);
            setError("");
        };

        i18n.on("languageChanged", handleLanguageChange);

        return () => {
            i18n.off("languageChanged", handleLanguageChange);
        };
    }, [i18n]);

    useEffect(() => {
        return () => {
            voiceRequestRef.current += 1;
            chatRequestRef.current += 1;

            if ("speechSynthesis" in window) {
                window.speechSynthesis.cancel();
            }

            releaseAudio();

            if (recognitionRef.current) {
                recognitionRef.current.abort();
            }
        };
    }, []);

    const submitMessage = async (value = input) => {
        const question = value.trim();

        if (!question || loading) return;

        const requestId = ++chatRequestRef.current;
        const language = mr ? "mr" : "en";

        setError("");
        setInput("");
        setLoading(true);

        setMessages((previous) => [
            ...previous,
            {
                id: crypto.randomUUID(),
                role: "user",
                content: question,
                language
            }
        ]);

        try {
            const data = await sendMessage(question, language);

            if (requestId !== chatRequestRef.current) return;

            if (!data.success || !data.answer) {
                throw new Error("Invalid response");
            }

            const answer = data.answer
                .replace(/शेटविमा(?:\s*(?:एआय|AI))?/g, "शेतविमा AI")
                .replace(/शेतविमा\s*एआय/g, "शेतविमा AI");

            setMessages((previous) => [
                ...previous,
                {
                    id: crypto.randomUUID(),
                    role: "assistant",
                    content: answer,
                    language
                }
            ]);
        } catch {
            if (requestId !== chatRequestRef.current) return;

            setError(
                mr
                    ? "उत्तर मिळवताना समस्या आली. कृपया पुन्हा प्रयत्न करा."
                    : "Unable to get a response. Please try again."
            );
        } finally {
            if (requestId === chatRequestRef.current) {
                setLoading(false);
            }
        }
    };

    const startVoice = () => {
        if (listening && recognitionRef.current) {
            recognitionRef.current.stop();
            setListening(false);
            return;
        }

        const SpeechRecognition =
            window.SpeechRecognition ||
            window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            setError(
                mr
                    ? "या Browser मध्ये Voice Input उपलब्ध नाही."
                    : "Voice input is not supported in this browser."
            );
            return;
        }

        stopVoice();
        setError("");

        const recognition = new SpeechRecognition();

        recognition.lang = mr ? "mr-IN" : "en-IN";
        recognition.continuous = false;
        recognition.interimResults = false;

        recognition.onstart = () => {
            setListening(true);
        };

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            setInput(transcript);
            setListening(false);
        };

        recognition.onerror = (event) => {
            setListening(false);

            if (event.error === "aborted") return;

            setError(
                mr
                    ? "आवाज ओळखताना समस्या आली. Microphone Permission तपासा."
                    : "Unable to recognize speech. Check microphone permissions."
            );
        };

        recognition.onend = () => {
            setListening(false);
        };

        recognitionRef.current = recognition;

        try {
            recognition.start();
        } catch {
            setListening(false);
            setError(
                mr
                    ? "Microphone सुरू करता आला नाही."
                    : "Unable to start the microphone."
            );
        }
    };

    const speak = async (message) => {
        if (
            speaking === message.id ||
            voiceLoading === message.id
        ) {
            stopVoice();
            return;
        }

        stopVoice();
        setError("");

        const requestId = ++voiceRequestRef.current;
        const language = message.language || (mr ? "mr" : "en");

        const cleanText = message.content
            .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
            .replace(/[*#_`]/g, "")
            .trim();

        try {
            if (language === "mr") {
                setVoiceLoading(message.id);

                const audioBlob = await generateVoice(
                    cleanText,
                    "mr"
                );

                if (requestId !== voiceRequestRef.current) return;

                if (!audioBlob || !audioBlob.size) {
                    throw new Error("Empty audio response");
                }

                const audioUrl = URL.createObjectURL(audioBlob);
                const audio = new Audio(audioUrl);

                audioRef.current = audio;
                audioUrlRef.current = audioUrl;

                audio.onended = () => {
                    if (requestId === voiceRequestRef.current) {
                        releaseAudio();
                        setSpeaking(null);
                        setVoiceLoading(null);
                    }
                };

                audio.onerror = () => {
                    if (requestId === voiceRequestRef.current) {
                        releaseAudio();
                        setSpeaking(null);
                        setVoiceLoading(null);

                        setError(
                            mr
                                ? "मराठी आवाज ऐकताना समस्या आली."
                                : "Unable to play Marathi audio."
                        );
                    }
                };

                await audio.play();

                if (requestId !== voiceRequestRef.current) return;

                setVoiceLoading(null);
                setSpeaking(message.id);
            } else {
                if (!("speechSynthesis" in window)) {
                    throw new Error("Speech synthesis unavailable");
                }

                const utterance =
                    new SpeechSynthesisUtterance(cleanText);

                utterance.lang = "en-IN";
                utterance.rate = 0.95;

                const voices = window.speechSynthesis.getVoices();

                const englishVoice = voices.find(
                    (voice) => voice.lang === "en-IN"
                );

                if (englishVoice) {
                    utterance.voice = englishVoice;
                }

                utterance.onend = () => {
                    if (requestId === voiceRequestRef.current) {
                        setSpeaking(null);
                    }
                };

                utterance.onerror = () => {
                    if (requestId === voiceRequestRef.current) {
                        setSpeaking(null);
                        setError(
                            mr
                                ? "इंग्रजी आवाज ऐकताना समस्या आली."
                                : "Unable to play English audio."
                        );
                    }
                };

                setSpeaking(message.id);
                window.speechSynthesis.speak(utterance);
            }
        } catch {
            if (requestId !== voiceRequestRef.current) return;

            releaseAudio();
            setSpeaking(null);
            setVoiceLoading(null);

            setError(
                mr
                    ? "आवाज तयार करताना समस्या आली. पुन्हा प्रयत्न करा."
                    : "Unable to generate speech. Please try again."
            );
        }
    };

    const copyMessage = async (message) => {
        try {
            await navigator.clipboard.writeText(message.content);

            setCopied(message.id);

            setTimeout(() => {
                setCopied((current) =>
                    current === message.id ? null : current
                );
            }, 2000);
        } catch {
            setError(
                mr
                    ? "उत्तर Copy करता आले नाही."
                    : "Unable to copy the response."
            );
        }
    };

    const clearChat = () => {
        chatRequestRef.current += 1;

        stopVoice();

        if (recognitionRef.current) {
            recognitionRef.current.abort();
            recognitionRef.current = null;
        }

        setMessages([]);
        setInput("");
        setError("");
        setCopied(null);
        setLoading(false);
        setListening(false);
    };

    return (
        <main className="min-h-[85vh] bg-[#F5F8F4] px-4 py-8 md:px-8 md:py-12">
            <div className="mx-auto max-w-5xl">
                <div className="mb-7 text-center">
                    <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-green-800">
                        <Sparkles size={16} />
                        {mr
                            ? "AI आधारित पीक विमा सहाय्यक"
                            : "AI Powered Crop Insurance Assistant"}
                    </div>

                    <h1 className="text-3xl font-bold text-[#0B3D20] md:text-4xl">
                        {mr
                            ? "शेतविमा AI सहाय्यक"
                            : "ShetVima AI Assistant"}
                    </h1>

                    <p className="mt-3 text-gray-600">
                        {mr
                            ? "पीक विम्यासंबंधी तुमचे प्रश्न विचारा आणि सोप्या भाषेत मार्गदर्शन मिळवा."
                            : "Ask questions about crop insurance and get guidance in simple language."}
                    </p>
                </div>

                <div className="overflow-hidden rounded-2xl border border-green-100 bg-white shadow-lg">
                    <div className="flex items-center justify-between bg-[#0B3D20] px-5 py-4 text-white">
                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-white/15 p-3">
                                <Bot size={25} />
                            </div>

                            <div>
                                <h2 className="font-bold">
                                    {mr
                                        ? "शेतविमा AI"
                                        : "ShetVima AI"}
                                </h2>

                                <div className="mt-1 flex items-center gap-2 text-xs text-green-200">
                                    <span className="h-2 w-2 rounded-full bg-green-400" />
                                    {mr
                                        ? "तुमच्या मदतीसाठी तयार"
                                        : "Ready to assist you"}
                                </div>
                            </div>
                        </div>

                        <button
                            onClick={clearChat}
                            className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-sm transition hover:bg-white/20"
                        >
                            <Trash2 size={17} />

                            <span className="hidden sm:inline">
                                {mr ? "चॅट साफ करा" : "Clear Chat"}
                            </span>
                        </button>
                    </div>

                    <div
                        ref={chatRef}
                        className="h-[55vh] min-h-[350px] overflow-y-auto p-4 md:p-6"
                    >
                        {messages.length === 0 && (
                            <div className="flex h-full flex-col items-center justify-center">
                                <div className="mb-4 rounded-2xl bg-green-100 p-5 text-green-800">
                                    <Bot size={42} />
                                </div>

                                <h3 className="text-xl font-bold text-[#0B3D20]">
                                    {mr
                                        ? "नमस्कार शेतकरी मित्रांनो!"
                                        : "Hello, Farmers!"}
                                </h3>

                                <p className="mb-6 mt-2 text-center text-sm text-gray-600">
                                    {mr
                                        ? "मी तुमची कशी मदत करू शकतो?"
                                        : "How can I help you today?"}
                                </p>

                                <div className="grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
                                    {suggestions.map((question) => (
                                        <button
                                            key={question}
                                            onClick={() =>
                                                submitMessage(question)
                                            }
                                            className="rounded-xl border border-green-200 bg-green-50 p-4 text-left text-sm font-medium text-green-900 transition hover:border-green-500 hover:bg-green-100"
                                        >
                                            {question}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {messages.map((message) => (
                            <div
                                key={message.id}
                                className={`mb-5 flex items-start gap-3 ${
                                    message.role === "user"
                                        ? "flex-row-reverse"
                                        : "flex-row"
                                }`}
                            >
                                <div
                                    className={`shrink-0 rounded-xl p-2.5 ${
                                        message.role === "user"
                                            ? "bg-[#0B3D20] text-white"
                                            : "bg-green-100 text-green-800"
                                    }`}
                                >
                                    {message.role === "user" ? (
                                        <User size={20} />
                                    ) : (
                                        <Bot size={20} />
                                    )}
                                </div>

                                <div
                                    className={`max-w-[85%] rounded-2xl px-5 py-4 ${
                                        message.role === "user"
                                            ? "bg-[#0B3D20] text-white"
                                            : "border border-green-100 bg-[#F0F7EE] text-gray-800"
                                    }`}
                                >
                                    {message.role === "user" ? (
                                        <p className="whitespace-pre-wrap leading-relaxed">
                                            {message.content}
                                        </p>
                                    ) : (
                                        <>
                                            <div className="text-[15px] leading-relaxed [&_p]:mb-3 [&_ul]:mb-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:mb-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:mb-2 [&_strong]:font-bold [&_strong]:text-green-950 [&_h1]:mb-3 [&_h1]:font-bold [&_h2]:mb-3 [&_h2]:font-bold [&_h3]:mb-2 [&_h3]:font-bold">
                                                <TranslatedAssistantReply
    message={message}
    speaking={speaking}
    voiceLoading={voiceLoading}
    copied={copied}
    onSpeak={speak}
    onCopy={copyMessage}
/>
</div>
                                        </>
                                    )}
                                </div>
                            </div>
                        ))}

                        {loading && (
                            <div className="mb-4 flex items-start gap-3">
                                <div className="rounded-xl bg-green-100 p-2.5 text-green-800">
                                    <Bot size={20} />
                                </div>

                                <div className="flex items-center gap-3 rounded-2xl bg-green-50 px-5 py-4 text-sm text-green-800">
                                    <LoaderCircle
                                        size={20}
                                        className="animate-spin"
                                    />

                                    {mr
                                        ? "तुमच्या प्रश्नाचे उत्तर शोधत आहे..."
                                        : "Finding an answer to your question..."}
                                </div>
                            </div>
                        )}

                        <div ref={bottomRef} />
                    </div>

                    {error && (
                        <div className="mx-4 mb-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    <div className="border-t border-green-100 bg-white p-4 md:p-5">
                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                submitMessage();
                            }}
                            className="flex items-center gap-3"
                        >
                            <button
                                type="button"
                                onClick={startVoice}
                                aria-label={
                                    mr ? "आवाजाने प्रश्न विचारा" : "Voice input"
                                }
                                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition ${
                                    listening
                                        ? "animate-pulse bg-red-100 text-red-600"
                                        : "bg-green-100 text-green-800 hover:bg-green-200"
                                }`}
                            >
                                {listening ? (
                                    <MicOff size={22} />
                                ) : (
                                    <Mic size={22} />
                                )}
                            </button>

                            <input
                                type="text"
                                value={input}
                                onChange={(event) =>
                                    setInput(event.target.value)
                                }
                                placeholder={
                                    listening
                                        ? mr
                                            ? "तुमचा आवाज ऐकत आहे..."
                                            : "Listening..."
                                        : mr
                                            ? "तुमचा प्रश्न येथे लिहा..."
                                            : "Type your question here..."
                                }
                                className="h-12 min-w-0 flex-1 rounded-xl border border-green-200 px-4 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                            />

                            <button
                                type="submit"
                                disabled={!input.trim() || loading}
                                aria-label={mr ? "पाठवा" : "Send"}
                                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#0B3D20] text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {loading ? (
                                    <LoaderCircle
                                        size={22}
                                        className="animate-spin"
                                    />
                                ) : (
                                    <Send size={22} />
                                )}
                            </button>
                        </form>

                        <p className="mt-3 text-center text-xs text-gray-500">
                            {mr
                                ? "AI द्वारे दिलेली माहिती मार्गदर्शनासाठी आहे. अंतिम निर्णयासाठी अधिकृत विमा कंपनीशी संपर्क साधा."
                                : "AI-generated information is for guidance. Contact your official insurance provider for final decisions."}
                        </p>
                    </div>
                </div>
            </div>
        </main>
    );
}
