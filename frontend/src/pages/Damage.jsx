import useTranslatedResult from "../hooks/useTranslatedResult";

import { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import ReactMarkdown from "react-markdown";
import {
    ScanEye,
    ImagePlus,
    UploadCloud,
    Sprout,
    MapPin,
    CloudRain,
    ClipboardCheck,
    ListChecks,
    Sparkles,
    LoaderCircle,
    X,
    AlertCircle,
    CheckCircle2,
    Copy,
    Check,
    RotateCcw
} from "lucide-react";
import { analyzeDamage } from "../services/api";

export default function Damage() {
    const { i18n } = useTranslation();
    const mr = i18n.language !== "en";

    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState("");
    const [crop, setCrop] = useState("");
    const [district, setDistrict] = useState("");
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

    useEffect(() => {
        return () => {
            if (preview) {
                URL.revokeObjectURL(preview);
            }
        };
    }, [preview]);

    const features = [
        {
            icon: ScanEye,
            title: mr
                ? "दृश्यमान नुकसान"
                : "Visible Damage",
            description: mr
                ? "फोटोमध्ये दिसणाऱ्या नुकसानाची प्राथमिक माहिती."
                : "Preliminary observations of visible crop damage."
        },
        {
            icon: CloudRain,
            title: mr
                ? "संभाव्य कारणे"
                : "Possible Causes",
            description: mr
                ? "दिसणाऱ्या लक्षणांवर आधारित संभाव्य कारणे."
                : "Possible causes based on visible symptoms."
        },
        {
            icon: ClipboardCheck,
            title: mr
                ? "प्राथमिक निरीक्षण"
                : "Preliminary Assessment",
            description: mr
                ? "पिकाच्या स्थितीचे AI आधारित निरीक्षण."
                : "AI-assisted observation of crop condition."
        },
        {
            icon: ListChecks,
            title: mr
                ? "पुढील उपाययोजना"
                : "Recommended Actions",
            description: mr
                ? "पुढील तपासणी आणि आवश्यक मार्गदर्शन."
                : "Suggested next steps and further verification."
        }
    ];

    const selectFile = (selectedFile) => {
        if (!selectedFile || loading) return;

        setError("");

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(selectedFile.type)) {
            setError(
                mr
                    ? "कृपया JPG, PNG किंवा WEBP फोटो निवडा."
                    : "Please select a JPG, PNG or WEBP image."
            );
            return;
        }

        if (selectedFile.size > 10 * 1024 * 1024) {
            setError(
                mr
                    ? "फोटो 10 MB पेक्षा मोठा नसावा."
                    : "The image must not exceed 10 MB."
            );
            return;
        }

        if (selectedFile.size === 0) {
            setError(
                mr
                    ? "निवडलेली फोटो फाइल रिकामी आहे."
                    : "The selected image is empty."
            );
            return;
        }

        setFile(selectedFile);
        setPreview(URL.createObjectURL(selectedFile));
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
        setPreview("");
        setResult("");
        setError("");
        setResponseTime(null);
        setCopied(false);

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const resetForm = () => {
        removeFile();
        setCrop("");
        setDistrict("");
    };

    const handleAnalyze = async () => {
        if (!file || loading) return;

        setResultLanguage(mr ? "mr" : "en");
        setLoading(true);
        setError("");
        setResult("");
        setResponseTime(null);

        try {
            const data = await analyzeDamage(
                file,
                crop.trim(),
                district.trim(),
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

            setResult(
                analysis
                    .replace(
                        /शेटविमा(?:\s*(?:एआय|AI))?/g,
                        "शेतविमा AI"
                    )
                    .replace(
                        /शेतविमा\s*एआय/g,
                        "शेतविमा AI"
                    )
            );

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
                    ? "फोटोचे विश्लेषण करताना समस्या आली. कृपया पुन्हा प्रयत्न करा."
                    : "Unable to analyze the image. Please try again."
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
                            ? "AI आधारित पीक नुकसान तपासणी"
                            : "AI Powered Crop Damage Assessment"}
                    </div>

                    <h1 className="text-3xl font-bold text-[#0B3D20] md:text-4xl">
                        {mr
                            ? "पीक नुकसान विश्लेषण"
                            : "Crop Damage Analyzer"}
                    </h1>

                    <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-gray-600">
                        {mr
                            ? "नुकसान झालेल्या पिकाचा फोटो अपलोड करा आणि AI च्या मदतीने प्राथमिक निरीक्षण व पुढील मार्गदर्शन मिळवा."
                            : "Upload a photo of your damaged crop and receive AI-assisted preliminary observations and guidance."}
                    </p>
                </div>

                <div className="grid items-start gap-6 lg:grid-cols-[1.5fr_1fr]">

                    <section className="overflow-hidden rounded-2xl border border-green-100 bg-white shadow-sm">

                        <div className="flex items-center gap-4 bg-[#0B3D20] px-6 py-5 text-white">
                            <div className="rounded-xl bg-white/15 p-3">
                                <ImagePlus size={27} />
                            </div>

                            <div>
                                <h2 className="text-lg font-bold">
                                    {mr
                                        ? "पिकाचा फोटो अपलोड करा"
                                        : "Upload Crop Image"}
                                </h2>

                                <p className="mt-1 text-sm text-green-200">
                                    {mr
                                        ? "नुकसान स्पष्ट दिसणारा फोटो निवडा"
                                        : "Choose a clear photo showing crop damage"}
                                </p>
                            </div>
                        </div>

                        <div className="p-5 md:p-7">

                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                disabled={loading}
                                className="hidden"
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
                                    className={`flex min-h-[280px] flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition ${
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
                                            ? "नुकसान झालेल्या पिकाचा फोटो"
                                            : "Damaged Crop Image"}
                                    </h3>

                                    <p className="mb-5 mt-2 text-sm text-gray-500">
                                        {mr
                                            ? "फोटो येथे Drag & Drop करा किंवा निवडा"
                                            : "Drag and drop an image or browse"}
                                    </p>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            fileInputRef.current?.click()
                                        }
                                        className="rounded-xl bg-[#0B3D20] px-7 py-3 text-sm font-semibold text-white transition hover:bg-green-800"
                                    >
                                        {mr
                                            ? "फोटो निवडा"
                                            : "Choose Image"}
                                    </button>

                                    <p className="mt-4 text-xs text-gray-500">
                                        JPG, PNG, WEBP • Maximum 10 MB
                                    </p>
                                </div>
                            ) : (
                                <div className="overflow-hidden rounded-2xl border border-green-200 bg-green-50">

                                    <div className="relative">
                                        <img
                                            src={preview}
                                            alt={
                                                mr
                                                    ? "अपलोड केलेला पिकाचा फोटो"
                                                    : "Uploaded crop image"
                                            }
                                            className="h-64 w-full bg-green-950/5 object-contain md:h-80"
                                        />

                                        <button
                                            type="button"
                                            disabled={loading}
                                            onClick={removeFile}
                                            aria-label="Remove image"
                                            className="absolute right-3 top-3 rounded-full bg-white p-2.5 text-gray-700 shadow-md transition hover:bg-red-100 hover:text-red-600 disabled:opacity-40"
                                        >
                                            <X size={20} />
                                        </button>
                                    </div>

                                    <div className="flex items-center gap-3 p-4">
                                        <CheckCircle2
                                            size={21}
                                            className="shrink-0 text-green-700"
                                        />

                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-semibold text-green-950">
                                                {file.name}
                                            </p>

                                            <p className="mt-1 text-xs text-gray-500">
                                                {(file.size / 1024 / 1024).toFixed(2)} MB
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="mt-6 grid gap-4 sm:grid-cols-2">

                                <div>
                                    <label
                                        htmlFor="crop-name"
                                        className="mb-2 flex items-center gap-2 text-sm font-semibold text-green-950"
                                    >
                                        <Sprout size={18} />

                                        {mr
                                            ? "पिकाचे नाव"
                                            : "Crop Name"}
                                    </label>

                                    <input
                                        id="crop-name"
                                        type="text"
                                        value={crop}
                                        disabled={loading}
                                        maxLength={100}
                                        onChange={(event) =>
                                            setCrop(event.target.value)
                                        }
                                        placeholder={
                                            mr
                                                ? "उदा. सोयाबीन"
                                                : "e.g. Soybean"
                                        }
                                        className="w-full rounded-xl border border-green-200 px-4 py-3 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="crop-district"
                                        className="mb-2 flex items-center gap-2 text-sm font-semibold text-green-950"
                                    >
                                        <MapPin size={18} />

                                        {mr ? "जिल्हा" : "District"}
                                    </label>

                                    <input
                                        id="crop-district"
                                        type="text"
                                        value={district}
                                        disabled={loading}
                                        maxLength={100}
                                        onChange={(event) =>
                                            setDistrict(event.target.value)
                                        }
                                        placeholder={
                                            mr
                                                ? "उदा. लातूर"
                                                : "e.g. Latur"
                                        }
                                        className="w-full rounded-xl border border-green-200 px-4 py-3 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                                    />
                                </div>

                            </div>

                            <p className="mt-2 text-xs text-gray-500">
                                {mr
                                    ? "पिकाचे नाव आणि जिल्हा देणे ऐच्छिक आहे."
                                    : "Crop name and district are optional."}
                            </p>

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
                                        ? "पिकाचे विश्लेषण होत आहे..."
                                        : "Analyzing crop image..."
                                    : mr
                                        ? "पीक नुकसानीचे विश्लेषण करा"
                                        : "Analyze Crop Damage"}
                            </button>

                            {loading && (
                                <p className="mt-4 text-center text-sm text-gray-500">
                                    {mr
                                        ? "AI फोटोमधील पिकाच्या स्थितीचे निरीक्षण करत आहे."
                                        : "AI is reviewing the visible crop condition."}
                                </p>
                            )}

                            <p className="mt-4 text-xs leading-relaxed text-gray-500">
                                {mr
                                    ? "फोटो विश्लेषणासाठी AI सेवेकडे पाठवला जातो. फोटोमध्ये अनावश्यक वैयक्तिक माहिती नसावी."
                                    : "The image is sent to an AI service for analysis. Avoid including unnecessary personal information."}
                            </p>

                        </div>
                    </section>

                    <section className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm">

                        <h2 className="mb-5 text-xl font-bold text-[#0B3D20]">
                            {mr
                                ? "विश्लेषणामध्ये काय मिळेल?"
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

                        <div className="mt-5 rounded-xl border border-green-200 bg-green-50 p-4">

                            <h3 className="mb-3 font-bold text-green-950">
                                {mr
                                    ? "चांगल्या फोटोसाठी सूचना"
                                    : "Tips for a Better Image"}
                            </h3>

                            <ul className="list-disc space-y-2 pl-5 text-sm text-gray-600">
                                <li>
                                    {mr
                                        ? "नैसर्गिक प्रकाशात फोटो घ्या."
                                        : "Capture the image in natural light."}
                                </li>

                                <li>
                                    {mr
                                        ? "नुकसान झालेला भाग स्पष्ट दिसू द्या."
                                        : "Ensure the damaged area is clearly visible."}
                                </li>

                                <li>
                                    {mr
                                        ? "अस्पष्ट किंवा धूसर फोटो टाळा."
                                        : "Avoid blurry or unclear images."}
                                </li>
                            </ul>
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
                                            ? "पीक नुकसान विश्लेषणाचा निकाल"
                                            : "Crop Damage Analysis Result"}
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
                                onClick={resetForm}
                                className="mt-6 flex items-center gap-2 rounded-xl border border-green-300 px-5 py-3 text-sm font-semibold text-green-800 transition hover:bg-green-50"
                            >
                                <RotateCcw size={18} />

                                {mr
                                    ? "दुसरा फोटो तपासा"
                                    : "Analyze Another Image"}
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
                            {mr
                                ? "महत्त्वाची सूचना: "
                                : "Important Notice: "}
                        </strong>

                        {mr
                            ? "हे फोटोवर आधारित प्राथमिक AI निरीक्षण आहे. प्रत्यक्ष नुकसानाचे प्रमाण, कारण किंवा विमा भरपाई निश्चित करण्यासाठी अधिकृत पाहणी आवश्यक आहे."
                            : "This is a preliminary AI observation based on an image. Official inspection is required to establish actual damage, its cause or insurance compensation."}
                    </div>
                </div>

            </div>
        </main>
    );
}
