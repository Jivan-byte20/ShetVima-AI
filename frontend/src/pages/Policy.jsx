import useTranslatedResult from "../hooks/useTranslatedResult";

import { useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import ReactMarkdown from "react-markdown";
import {
    FileSearch,
    UploadCloud,
    FileText,
    ShieldCheck,
    IndianRupee,
    CalendarClock,
    FileCheck,
    LoaderCircle,
    X,
    AlertCircle,
    CheckCircle2,
    Sparkles,
    Copy,
    Check,
    RotateCcw,
    LockKeyhole
} from "lucide-react";
import { analyzePolicy } from "../services/api";

export default function Policy() {
    const { i18n } = useTranslation();
    const mr = i18n.language !== "en";

    const [file, setFile] = useState(null);
    const [dragging, setDragging] = useState(false);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState("");
    const [resultLanguage, setResultLanguage] = useState("mr");

    const {
        translatedResult,
        translating,
        translationError
    } = useTranslatedResult(result, resultLanguage);
    const [error, setError] = useState("");
    const [copied, setCopied] = useState(false);
    const [responseTime, setResponseTime] = useState(null);

    const fileInputRef = useRef(null);
    const resultRef = useRef(null);

    const features = [
        {
            icon: ShieldCheck,
            title: mr ? "विमा संरक्षण" : "Insurance Coverage",
            description: mr
                ? "कोणत्या प्रकारच्या नुकसानीसाठी विमा संरक्षण आहे."
                : "Understand the types of damage covered."
        },
        {
            icon: IndianRupee,
            title: mr ? "विमा रक्कम" : "Sum Insured",
            description: mr
                ? "पॉलिसीमध्ये नमूद केलेली विमा रक्कम."
                : "Identify the insured amount in your policy."
        },
        {
            icon: CalendarClock,
            title: mr ? "महत्त्वाच्या तारखा" : "Important Dates",
            description: mr
                ? "विमा कालावधी आणि नमूद केलेल्या अंतिम तारखा."
                : "Find policy periods and specified deadlines."
        },
        {
            icon: FileCheck,
            title: mr ? "दाव्याच्या अटी" : "Claim Conditions",
            description: mr
                ? "विमा दावा करण्यासाठी आवश्यक अटी आणि प्रक्रिया."
                : "Understand claim conditions and procedures."
        }
    ];

    const selectFile = (selectedFile) => {
        if (!selectedFile || loading) return;

        setError("");

        if (
            selectedFile.type !== "application/pdf" &&
            !selectedFile.name.toLowerCase().endsWith(".pdf")
        ) {
            setError(
                mr
                    ? "कृपया फक्त PDF file निवडा."
                    : "Please select a PDF file only."
            );
            return;
        }

        if (selectedFile.size > 10 * 1024 * 1024) {
            setError(
                mr
                    ? "PDF file 10 MB पेक्षा मोठी नसावी."
                    : "The PDF file must not exceed 10 MB."
            );
            return;
        }

        if (selectedFile.size === 0) {
            setError(
                mr
                    ? "निवडलेली PDF रिकामी आहे."
                    : "The selected PDF is empty."
            );
            return;
        }

        setFile(selectedFile);
        setResult("");
        setResponseTime(null);
        setCopied(false);
    };

    const handleDrop = (event) => {
        event.preventDefault();
        setDragging(false);

        if (loading) return;

        const selectedFile = event.dataTransfer.files[0];

        if (selectedFile) {
            selectFile(selectedFile);
        }
    };

    const removeFile = () => {
        if (loading) return;

        setFile(null);
        setResult("");
        setError("");
        setResponseTime(null);
        setCopied(false);

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleAnalyze = async () => {
        if (!file || loading) return;

        setResultLanguage(mr ? "mr" : "en");
        setLoading(true);
        setError("");
        setResult("");
        setResponseTime(null);

        try {
            const data = await analyzePolicy(
                file,
                mr ? "mr" : "en"
            );

            const analysis = data.analysis || data.answer;

            if (
                !data.success ||
                typeof analysis !== "string" ||
                !analysis.trim()
            ) {
                throw new Error("Invalid analysis response");
            }

            setResult(analysis);
            setResponseTime(data.responseTime ?? null);

            setTimeout(() => {
                resultRef.current?.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }, 150);
        } catch {
            setError(
                mr
                    ? "पॉलिसीचे विश्लेषण करताना समस्या आली. कृपया PDF तपासून पुन्हा प्रयत्न करा."
                    : "Unable to analyze the policy. Please check your PDF and try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const copyResult = async () => {
        try {
            await navigator.clipboard.writeText(translatedResult);
            setCopied(true);

            setTimeout(() => {
                setCopied(false);
            }, 2000);
        } catch {
            setError(
                mr
                    ? "माहिती कॉपी करता आली नाही."
                    : "Unable to copy the analysis."
            );
        }
    };

    return (
        <main className="min-h-[85vh] bg-[#F5F8F4] px-4 py-10 md:px-8 md:py-14">
            <div className="mx-auto max-w-6xl">

                <div className="mb-10 text-center">
                    <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-green-800">
                        <Sparkles size={17} />

                        {mr
                            ? "AI आधारित पॉलिसी विश्लेषण"
                            : "AI Powered Policy Analysis"}
                    </div>

                    <h1 className="text-3xl font-bold text-[#0B3D20] md:text-4xl">
                        {mr
                            ? "विमा पॉलिसी विश्लेषण"
                            : "Insurance Policy Analyzer"}
                    </h1>

                    <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-gray-600">
                        {mr
                            ? "तुमची पीक विमा पॉलिसी PDF अपलोड करा आणि त्यातील विमा संरक्षण, रक्कम, अटी व महत्त्वाची माहिती सोप्या भाषेत समजून घ्या."
                            : "Upload your crop insurance policy PDF and understand its coverage, insured amount, conditions and important information in simple language."}
                    </p>
                </div>

                <div className="grid items-start gap-6 lg:grid-cols-[1.5fr_1fr]">

                    <section className="overflow-hidden rounded-2xl border border-green-100 bg-white shadow-sm">

                        <div className="flex items-center gap-4 bg-[#0B3D20] px-6 py-5 text-white">
                            <div className="rounded-xl bg-white/15 p-3">
                                <FileSearch size={27} />
                            </div>

                            <div>
                                <h2 className="text-lg font-bold">
                                    {mr
                                        ? "पॉलिसी अपलोड करा"
                                        : "Upload Your Policy"}
                                </h2>

                                <p className="mt-1 text-sm text-green-200">
                                    {mr
                                        ? "PDF स्वरूपातील विमा कागदपत्र"
                                        : "Insurance document in PDF format"}
                                </p>
                            </div>
                        </div>

                        <div className="p-5 md:p-7">

                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".pdf,application/pdf"
                                className="hidden"
                                disabled={loading}
                                onChange={(event) => {
                                    selectFile(event.target.files[0]);
                                    event.target.value = "";
                                }}
                            />

                            {!file ? (
                                <div
                                    onDragOver={(event) => {
                                        event.preventDefault();

                                        if (!loading) {
                                            setDragging(true);
                                        }
                                    }}
                                    onDragLeave={() =>
                                        setDragging(false)
                                    }
                                    onDrop={handleDrop}
                                    className={`flex min-h-[290px] flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition ${
                                        dragging
                                            ? "border-green-600 bg-green-100"
                                            : "border-green-300 bg-[#F8FBF7]"
                                    }`}
                                >
                                    <div className="mb-5 rounded-2xl bg-green-100 p-5 text-green-700">
                                        <UploadCloud size={42} />
                                    </div>

                                    <h3 className="text-lg font-bold text-[#0B3D20]">
                                        {mr
                                            ? "तुमची विमा पॉलिसी अपलोड करा"
                                            : "Upload Your Insurance Policy"}
                                    </h3>

                                    <p className="mb-5 mt-2 text-sm text-gray-500">
                                        {mr
                                            ? "PDF येथे Drag & Drop करा किंवा निवडा"
                                            : "Drag and drop your PDF here or browse"}
                                    </p>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            fileInputRef.current?.click()
                                        }
                                        className="rounded-xl bg-[#0B3D20] px-7 py-3 text-sm font-semibold text-white transition hover:bg-green-800"
                                    >
                                        {mr ? "PDF निवडा" : "Choose PDF"}
                                    </button>

                                    <p className="mt-4 text-xs text-gray-500">
                                        PDF Format • Maximum 10 MB
                                    </p>
                                </div>
                            ) : (
                                <div className="rounded-2xl border border-green-200 bg-green-50 p-5">

                                    <div className="flex items-center gap-4">
                                        <div className="shrink-0 rounded-xl bg-green-100 p-4 text-green-800">
                                            <FileText size={30} />
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <p className="break-all font-semibold text-green-950">
                                                {file.name}
                                            </p>

                                            <p className="mt-1 text-sm text-gray-500">
                                                {(file.size / 1024 / 1024).toFixed(2)} MB
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            disabled={loading}
                                            onClick={removeFile}
                                            aria-label="Remove PDF"
                                            className="rounded-lg p-2 text-gray-500 transition hover:bg-red-100 hover:text-red-600 disabled:opacity-40"
                                        >
                                            <X size={21} />
                                        </button>
                                    </div>

                                    <div className="mt-4 flex items-center gap-2 text-sm font-medium text-green-700">
                                        <CheckCircle2 size={17} />

                                        {mr
                                            ? "PDF विश्लेषणासाठी तयार आहे."
                                            : "PDF is ready for analysis."}
                                    </div>
                                </div>
                            )}

                            {error && (
                                <div className="mt-4 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                                    <AlertCircle
                                        size={20}
                                        className="shrink-0"
                                    />

                                    <span>{error}</span>
                                </div>
                            )}

                            <button
                                type="button"
                                onClick={handleAnalyze}
                                disabled={!file || loading}
                                className="mt-6 flex w-full items-center justify-center gap-3 rounded-xl bg-[#0B3D20] px-5 py-4 font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {loading ? (
                                    <LoaderCircle
                                        size={21}
                                        className="animate-spin"
                                    />
                                ) : (
                                    <Sparkles size={21} />
                                )}

                                {loading
                                    ? mr
                                        ? "पॉलिसीचे विश्लेषण होत आहे..."
                                        : "Analyzing your policy..."
                                    : mr
                                        ? "पॉलिसीचे विश्लेषण करा"
                                        : "Analyze Policy"}
                            </button>

                            {loading && (
                                <div className="mt-4 text-center text-sm text-gray-500">
                                    {mr
                                        ? "AI तुमच्या PDF मधील माहिती तपासत आहे. कृपया प्रतीक्षा करा."
                                        : "AI is reviewing your PDF. Please wait."}
                                </div>
                            )}

                            <div className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-gray-500">
                                <LockKeyhole
                                    size={16}
                                    className="shrink-0 text-green-700"
                                />

                                <span>
                                    {mr
                                        ? "तुमची PDF विश्लेषणासाठी AI सेवेकडे पाठवली जाते. अनावश्यक वैयक्तिक किंवा संवेदनशील माहिती असलेली कागदपत्रे अपलोड करू नका."
                                        : "Your PDF is sent to an AI service for analysis. Avoid uploading unnecessary personal or sensitive information."}
                                </span>
                            </div>

                        </div>
                    </section>

                    <section className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm">

                        <h2 className="mb-5 text-xl font-bold text-[#0B3D20]">
                            {mr
                                ? "तुम्हाला कोणती माहिती मिळेल?"
                                : "What Will You Learn?"}
                        </h2>

                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                            {features.map((feature, index) => {
                                const Icon = feature.icon;

                                return (
                                    <div
                                        key={index}
                                        className="flex items-start gap-4 rounded-xl border border-green-100 bg-[#F5F8F4] p-4"
                                    >
                                        <div className="shrink-0 rounded-xl bg-green-100 p-3 text-green-800">
                                            <Icon size={24} />
                                        </div>

                                        <div>
                                            <h3 className="font-bold text-[#0B3D20]">
                                                {feature.title}
                                            </h3>

                                            <p className="mt-1 text-sm leading-relaxed text-gray-600">
                                                {feature.description}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                    </section>

                </div>

                {result && (
                    <section
                        ref={resultRef}
                        className="mt-8 scroll-mt-28 overflow-hidden rounded-2xl border border-green-200 bg-white shadow-sm"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0B3D20] px-6 py-5 text-white">

                            <div className="flex items-center gap-3">
                                <CheckCircle2 size={28} />

                                <div>
                                    <h2 className="text-lg font-bold">
                                        {mr
                                            ? "पॉलिसी विश्लेषणाचा निकाल"
                                            : "Policy Analysis Result"}
                                    </h2>

                                    {typeof responseTime === "number" && (
                                        <p className="mt-1 text-xs text-green-200">
                                            {mr
                                                ? "विश्लेषणासाठी लागलेला वेळ"
                                                : "Analysis time"}
                                            : {(responseTime / 1000).toFixed(2)}s
                                        </p>
                                    )}
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={copyResult}
                                className="flex items-center gap-2 rounded-lg bg-white/15 px-4 py-2 text-sm transition hover:bg-white/25"
                            >
                                {copied ? (
                                    <Check size={17} />
                                ) : (
                                    <Copy size={17} />
                                )}

                                {copied
                                    ? mr
                                        ? "कॉपी झाले"
                                        : "Copied"
                                    : mr
                                        ? "कॉपी करा"
                                        : "Copy Result"}
                            </button>
                        </div>

                        <div className="p-6 md:p-8">

                            <div className="text-[15px] leading-relaxed text-gray-800 [&_p]:mb-4 [&_h1]:mb-4 [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:text-green-950 [&_h2]:mb-3 [&_h2]:mt-6 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-green-950 [&_h3]:mb-3 [&_h3]:mt-4 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-green-900 [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:mb-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:mb-2 [&_strong]:text-green-950">
                                <ReactMarkdown>
                                    {translating
    ? (mr ? "भाषांतर होत आहे..." : "Translating analysis...")
    : translationError
        ? (mr ? "भाषांतर उपलब्ध नाही. मूळ निकाल:" : "Translation unavailable. Original result:") + "\n\n" + result
        : translatedResult}
                                </ReactMarkdown>
                            </div>

                            <button
                                type="button"
                                onClick={removeFile}
                                className="mt-6 flex items-center gap-2 rounded-xl border border-green-300 px-5 py-3 text-sm font-semibold text-green-800 transition hover:bg-green-50"
                            >
                                <RotateCcw size={18} />

                                {mr
                                    ? "दुसरी पॉलिसी तपासा"
                                    : "Analyze Another Policy"}
                            </button>

                        </div>
                    </section>
                )}

                <div className="mt-8 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm leading-relaxed text-amber-900">

                    <AlertCircle
                        size={21}
                        className="shrink-0"
                    />

                    <div>
                        <strong>
                            {mr ? "महत्त्वाची सूचना: " : "Important Notice: "}
                        </strong>

                        {mr
                            ? "हे विश्लेषण AI आधारित मार्गदर्शन आहे. पॉलिसीमधील अधिकृत अटी अंतिम मानल्या जातील. विमा दाव्याच्या मंजुरीची हमी दिली जात नाही."
                            : "This analysis is AI-generated guidance. Official policy terms remain authoritative. Insurance claim approval is not guaranteed."}
                    </div>
                </div>

            </div>
        </main>
    );
}
