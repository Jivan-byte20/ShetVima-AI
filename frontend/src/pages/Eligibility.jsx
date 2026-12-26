
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
    ShieldCheck,
    Sprout,
    ClipboardCheck,
    CheckCircle2,
    AlertCircle,
    LoaderCircle,
    RotateCcw,
    Info,
    Clock
} from "lucide-react";
import { checkEligibility } from "../services/api";

const initialForm = {
    crop: "",
    district: "",
    taluka: "",
    season: "",
    year: new Date().getFullYear(),
    farmerType: "",
    area: "",
    insured: "",
    policyActive: "",
    damageType: ""
};

const crops = [
    ["Soybean", "सोयाबीन"],
    ["Cotton", "कापूस"],
    ["Tur", "तूर"],
    ["Wheat", "गहू"],
    ["Jowar", "ज्वारी"],
    ["Bajra", "बाजरी"],
    ["Rice", "भात"],
    ["Maize", "मका"],
    ["Gram", "हरभरा"],
    ["Sugarcane", "ऊस"],
    ["Pomegranate", "डाळिंब"],
    ["Onion", "कांदा"],
    ["Groundnut", "भुईमूग"]
];

const districts = [
    ["Ahilyanagar", "अहिल्यानगर"],
    ["Akola", "अकोला"],
    ["Amravati", "अमरावती"],
     ["Aurangabad", "औरंगाबाद "],
    ["Beed", "बीड"],
    ["Bhandara", "भंडारा"],
    ["Buldhana", "बुलढाणा"],
    ["Chandrapur", "चंद्रपूर"],
    ["Dharashiv", "धाराशिव"],
    ["Dhule", "धुळे"],
    ["Gadchiroli", "गडचिरोली"],
    ["Gondia", "गोंदिया"],
    ["Hingoli", "हिंगोली"],
    ["Jalgaon", "जळगाव"],
    ["Jalna", "जालना"],
    ["Kolhapur", "कोल्हापूर"],
    ["Latur", "लातूर"],
    ["Mumbai City", "मुंबई शहर"],
    ["Mumbai Suburban", "मुंबई उपनगर"],
    ["Nagpur", "नागपूर"],
    ["Nanded", "नांदेड"],
    ["Nandurbar", "नंदुरबार"],
    ["Nashik", "नाशिक"],
    ["Palghar", "पालघर"],
    ["Parbhani", "परभणी"],
    ["Pune", "पुणे"],
    ["Raigad", "रायगड"],
    ["Ratnagiri", "रत्नागिरी"],
    ["Sangli", "सांगली"],
    ["Satara", "सातारा"],
    ["Sindhudurg", "सिंधुदुर्ग"],
    ["Solapur", "सोलापूर"],
    ["Thane", "ठाणे"],
    ["Wardha", "वर्धा"],
    ["Washim", "वाशिम"],
    ["Yavatmal", "यवतमाळ"]
];

const checkLabels = {
    crop_details: ["Crop and location details", "पीक आणि ठिकाणाची माहिती"],
    season_details: ["Season and year", "हंगाम आणि वर्ष"],
    farmer_details: ["Farmer and cultivation details", "शेतकरी आणि लागवडीची माहिती"],
    notified_crop: ["Notified crop", "अधिसूचित पीक"],
    notified_area: ["Notified area", "अधिसूचित क्षेत्र"],
    farmer_category_eligibility: ["Farmer category eligibility", "शेतकरी प्रकाराची पात्रता"],
    enrollment_deadline: ["Enrollment deadline", "विमा नोंदणीची अंतिम तारीख"],
    land_and_crop_records: ["Land and crop records", "जमीन आणि पिकाची कागदपत्रे"],
    insurance_registration: ["Insurance registration", "विमा नोंदणी"],
    active_policy: ["Active insurance policy", "सक्रिय विमा पॉलिसी"],
    damage_details: ["Damage details", "नुकसानाची माहिती"],
    covered_damage: ["Damage covered under policy", "पॉलिसीअंतर्गत नुकसान संरक्षण"],
    claim_reporting_deadline: ["Claim reporting deadline", "दावा नोंदवण्याची अंतिम तारीख"],
    loss_assessment: ["Official loss assessment", "अधिकृत नुकसान मूल्यांकन"]
};

const statusLabels = {
    preliminary_pass: ["Category preliminarily accepted", "शेतकरी प्रकार प्राथमिकदृष्ट्या स्वीकार्य"],
    provided: ["Provided", "माहिती उपलब्ध"],
    self_reported: ["Self-reported", "स्वयंघोषित माहिती"],
    missing: ["Missing", "माहिती अपूर्ण"],
    not_confirmed: ["Not confirmed", "पुष्टी नाही"],
    verification_required: ["Verification required", "पडताळणी आवश्यक"]
};

const statusColors = {
    preliminary_pass: "bg-green-100 text-green-800",
    provided: "bg-green-100 text-green-800",
    self_reported: "bg-blue-100 text-blue-800",
    missing: "bg-red-100 text-red-800",
    not_confirmed: "bg-red-100 text-red-800",
    verification_required: "bg-amber-100 text-amber-800"
};

const toBoolean = (value) =>
    value === "yes" ? true : value === "no" ? false : null;

export default function Eligibility() {
    const { i18n } = useTranslation();
    const mr = i18n.language !== "en";

    const [mode, setMode] = useState("enrollment");
    const [form, setForm] = useState(initialForm);
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(false);

    const t = (en, marathi) => mr ? marathi : en;

    const update = (name, value) => {
        setForm((previous) => ({
            ...previous,
            [name]: value
        }));

        setResult(null);
        setError(false);
    };

    const reset = () => {
        setForm({ ...initialForm });
        setResult(null);
        setError(false);
    };

    const changeMode = (value) => {
        setMode(value);
        reset();
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (loading) return;

        setLoading(true);
        setError(false);
        setResult(null);

        try {
            const data = await checkEligibility({
                ...form,
                mode,
                insured: toBoolean(form.insured),
                policyActive: toBoolean(form.policyActive),
                language: mr ? "mr" : "en"
            });

            if (!data.success || !data.result) {
                throw new Error("Invalid response");
            }

            setResult(data.result);

            setTimeout(() => {
                document
                    .getElementById("eligibility-result")
                    ?.scrollIntoView({
                        behavior: "smooth",
                        block: "start"
                    });
            }, 150);

        } catch {
            setError(true);
        } finally {
            setLoading(false);
        }
    };

    const fieldClass =
        "mt-2 w-full rounded-xl border border-green-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100 disabled:opacity-60";

    const selectField = (name, label, options) => (
        <div>
            <label htmlFor={name} className="text-sm font-semibold text-gray-700">
                {label}
            </label>

            <select
                id={name}
                value={form[name]}
                disabled={loading}
                onChange={(event) => update(name, event.target.value)}
                className={fieldClass}
            >
                <option value="">
                    {t("Select an option", "पर्याय निवडा")}
                </option>

                {options.map(([en, marathi]) => (
                    <option key={en} value={en}>
                        {t(en, marathi)}
                    </option>
                ))}
            </select>
        </div>
    );

    const inputField = (name, label, type = "text", attributes = {}) => (
        <div>
            <label htmlFor={name} className="text-sm font-semibold text-gray-700">
                {label}
            </label>

            <input
                id={name}
                type={type}
                value={form[name]}
                disabled={loading}
                onChange={(event) => update(name, event.target.value)}
                className={fieldClass}
                {...attributes}
            />
        </div>
    );

    const yesNoField = (name, label) => (
        <fieldset>
            <legend className="text-sm font-semibold text-gray-700">
                {label}
            </legend>

            <div className="mt-3 grid grid-cols-3 gap-2">
                {[
                    ["yes", t("Yes", "होय")],
                    ["no", t("No", "नाही")],
                    ["unknown", t("Not Sure", "माहीत नाही")]
                ].map(([value, text]) => (
                    <button
                        key={value}
                        type="button"
                        disabled={loading}
                        aria-pressed={form[name] === value}
                        onClick={() => update(name, value)}
                        className={`rounded-xl border px-2 py-3 text-sm font-semibold transition ${
                            form[name] === value
                                ? "border-[#0B3D20] bg-[#0B3D20] text-white"
                                : "border-green-200 bg-white text-gray-700 hover:bg-green-50"
                        }`}
                    >
                        {text}
                    </button>
                ))}
            </div>
        </fieldset>
    );

    const resultTitle =
        result?.status === "coverage_not_confirmed"
            ? t("Insurance Coverage Not Confirmed", "विमा संरक्षणाची पुष्टी नाही")
            : result?.status === "insufficient_information"
                ? t("Additional Information Required", "अधिक माहिती आवश्यक")
                : t("Official Verification Required", "अधिकृत पडताळणी आवश्यक");

    return (
        <main className="min-h-[85vh] bg-[#F5F8F4] px-4 py-8 md:px-8 md:py-12">

            <div className="mx-auto max-w-6xl">

                <header className="mb-9 text-center">

                    <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-green-800">
                        <ShieldCheck size={18} />
                        {t("Insurance Assessment", "विमा पात्रता मूल्यांकन")}
                    </div>

                    <h1 className="text-3xl font-bold text-[#0B3D20] md:text-4xl">
                        {t("Crop Insurance Eligibility Checker", "पीक विमा पात्रता तपासणी")}
                    </h1>

                    <p className="mt-3 text-gray-600">
                        {t(
                            "Check preliminary enrollment and insurance claim requirements.",
                            "पीक विमा नोंदणी आणि नुकसानभरपाई दाव्याच्या प्राथमिक अटी तपासा."
                        )}
                    </p>

                </header>

                <div className="mb-7 grid gap-4 md:grid-cols-2">

                    {[
                        {
                            id: "enrollment",
                            icon: Sprout,
                            title: t("Enrollment Eligibility", "विमा योजनेसाठी पात्रता"),
                            description: t(
                                "Can I enroll my crop in an insurance scheme?",
                                "मला माझ्या पिकाचा विमा काढता येईल का?"
                            )
                        },
                        {
                            id: "claim",
                            icon: ShieldCheck,
                            title: t("Claim Eligibility", "नुकसानभरपाई दाव्यासाठी पात्रता"),
                            description: t(
                                "Can I submit an insurance claim for crop damage?",
                                "पिकाच्या नुकसानीसाठी मला विमा दावा करता येईल का?"
                            )
                        }
                    ].map((item) => {
                        const ModeIcon = item.icon;

                        return (
                            <button
                                key={item.id}
                                disabled={loading}
                                aria-pressed={mode === item.id}
                                onClick={() => changeMode(item.id)}
                                className={`rounded-2xl border-2 p-6 text-left transition ${
                                    mode === item.id
                                        ? "border-[#0B3D20] bg-[#0B3D20] text-white"
                                        : "border-green-100 bg-white text-[#0B3D20] hover:border-green-600"
                                }`}
                            >
                                <ModeIcon size={34} className="mb-4" />

                                <h2 className="text-lg font-bold">
                                    {item.title}
                                </h2>

                                <p className="mt-2 text-sm opacity-80">
                                    {item.description}
                                </p>
                            </button>
                        );
                    })}

                </div>

                <form
                    onSubmit={handleSubmit}
                    className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm md:p-8"
                >

                    <h2 className="mb-7 flex items-center gap-3 text-xl font-bold text-[#0B3D20]">
                        <ClipboardCheck size={24} />
                        {t("Agricultural Information", "शेती आणि पिकाची माहिती")}
                    </h2>

                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

                        {selectField("crop", t("Crop Name", "पिकाचे नाव"), crops)}

                        {selectField("district", t("District", "जिल्हा"), districts)}

                        {inputField("taluka", t("Taluka", "तालुका"), "text", {
                            maxLength: 100
                        })}

                        {selectField("season", t("Season", "हंगाम"), [
                            ["Kharif", "खरीप"],
                            ["Rabi", "रब्बी"],
                            ["Summer", "उन्हाळी"]
                        ])}

                        {inputField("year", t("Year", "वर्ष"), "number", {
                            min: 2000,
                            max: 2100
                        })}

                        {selectField("farmerType", t("Farmer Type", "शेतकरी प्रकार"), [
                            ["Landowner", "जमीनमालक"],
                            ["Tenant Farmer", "भाडेकरू शेतकरी"],
                            ["Sharecropper", "बटाईदार"],
                            ["Other", "इतर"]
                        ])}

                        {inputField(
                            "area",
                            t("Cultivated Area (Hectares)", "लागवड क्षेत्र (हेक्टर)"),
                            "number",
                            { min: 0.01, step: "0.01" }
                        )}

                    </div>

                    {mode === "claim" && (
                        <div className="mt-8 border-t border-green-100 pt-7">

                            <h2 className="mb-6 text-lg font-bold text-[#0B3D20]">
                                {t("Insurance and Damage Details", "विमा आणि नुकसानाची माहिती")}
                            </h2>

                            <div className="grid gap-6 md:grid-cols-2">

                                {yesNoField(
                                    "insured",
                                    t("Have you purchased crop insurance?", "तुम्ही पीक विमा घेतला आहे का?")
                                )}

                                {yesNoField(
                                    "policyActive",
                                    t("Is your insurance policy active?", "तुमची विमा पॉलिसी सक्रिय आहे का?")
                                )}

                                {selectField(
                                    "damageType",
                                    t("Type of Damage", "नुकसानाचा प्रकार"),
                                    [
                                        ["Heavy Rain", "अतिवृष्टी"],
                                        ["Flood", "पूर"],
                                        ["Drought", "दुष्काळ"],
                                        ["Hailstorm", "गारपीट"],
                                        ["Pest Attack", "कीड प्रादुर्भाव"],
                                        ["Crop Disease", "पिकावरील रोग"],
                                        ["Other", "इतर"]
                                    ]
                                )}

                            </div>

                        </div>
                    )}

                    <div className="mt-8 flex flex-wrap gap-3">

                        <button
                            type="submit"
                            disabled={loading}
                            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0B3D20] px-5 py-4 font-semibold text-white hover:bg-green-800 disabled:opacity-50"
                        >
                            {loading
                                ? <LoaderCircle size={20} className="animate-spin" />
                                : <ShieldCheck size={20} />}

                            {loading
                                ? t("Checking...", "तपासणी सुरू आहे...")
                                : t("Check Eligibility Requirements", "पात्रतेच्या अटी तपासा")}
                        </button>

                        <button
                            type="button"
                            disabled={loading}
                            onClick={reset}
                            className="flex items-center justify-center gap-2 rounded-xl border border-green-200 px-5 py-4 font-semibold text-green-800 hover:bg-green-50 disabled:opacity-50"
                        >
                            <RotateCcw size={19} />
                            {t("Reset", "पुन्हा भरा")}
                        </button>

                    </div>

                    {error && (
                        <div role="alert" className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                            {t(
                                "Assessment failed. Check your inputs and try again.",
                                "तपासणी अयशस्वी झाली. माहिती तपासून पुन्हा प्रयत्न करा."
                            )}
                        </div>
                    )}

                </form>

                {result && (
                    <section
                        id="eligibility-result"
                        aria-live="polite"
                        className="mt-8 scroll-mt-28 overflow-hidden rounded-2xl border border-green-100 bg-white shadow-sm"
                    >

                        <div className="bg-[#0B3D20] p-6 text-white">

                            <h2 className="flex items-center gap-3 text-xl font-bold">
                                <ClipboardCheck size={26} />

                                {t("Eligibility Assessment Report", "पात्रता तपासणी अहवाल")}
                            </h2>

                            <p className="mt-2 text-sm text-green-100">
                                {t("Condition-by-condition assessment", "प्रत्येक अटीचे स्वतंत्र मूल्यांकन")}
                            </p>

                        </div>

                        <div className="p-5 md:p-8">

                            <div className="mb-7 grid grid-cols-2 gap-3 lg:grid-cols-4">

                                {[
                                    [result.summary.total, t("Total Checks", "एकूण अटी"), "bg-gray-100 text-gray-800"],
                                    [result.summary.provided + result.summary.selfReported, t("Inputs Provided", "दिलेली माहिती"), "bg-green-100 text-green-800"],
                                    [result.summary.missing + result.summary.notConfirmed, t("Missing / Unconfirmed", "अपूर्ण / अपुष्ट"), "bg-red-100 text-red-800"],
                                    [result.summary.verificationRequired, t("Verification Required", "पडताळणी आवश्यक"), "bg-amber-100 text-amber-800"]
                                ].map(([number, label, color]) => (
                                    <div key={label} className={`rounded-xl p-4 ${color}`}>
                                        <p className="text-3xl font-bold">
                                            {number}
                                        </p>

                                        <p className="mt-2 text-xs font-semibold">
                                            {label}
                                        </p>
                                    </div>
                                ))}

                            </div>

                            <div className="divide-y divide-gray-100">

                                {result.checks.map((check) => (
                                    <div
                                        key={check.id}
                                        className="flex flex-wrap items-center justify-between gap-3 py-4"
                                    >

                                        <div className="flex items-center gap-3 text-sm font-medium text-gray-700">

                                            {(check.status === "provided" || check.status === "preliminary_pass")
                                                ? <CheckCircle2 size={20} className="text-green-600" />
                                                : check.status === "missing" || check.status === "not_confirmed"
                                                    ? <AlertCircle size={20} className="text-red-500" />
                                                    : <Clock size={20} className="text-amber-600" />}

                                            {checkLabels[check.id]?.[mr ? 1 : 0] || check.id}

                                        </div>

                                        <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusColors[check.status] || "bg-gray-100"}`}>
                                            {statusLabels[check.status]?.[mr ? 1 : 0] || check.status}
                                        </span>

                                    </div>
                                ))}

                            </div>

                            <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-5">

                                <h3 className="flex items-center gap-2 font-bold text-amber-900">
                                    <AlertCircle size={22} />
                                    {resultTitle}
                                </h3>

                                <p className="mt-3 text-sm leading-relaxed text-amber-900">
                                    {t(
                                        "Official eligibility has not been determined. Verify the applicable scheme notification, policy terms and required records with the insurer or authorized office.",
                                        "अधिकृत पात्रता निश्चित झालेली नाही. संबंधित योजनेची अधिसूचना, विमा पॉलिसीच्या अटी आणि आवश्यक कागदपत्रे अधिकृत विमा कंपनी किंवा संबंधित कार्यालयाकडून पडताळून घ्या."
                                    )}
                                </p>

                            </div>

                        </div>

                    </section>
                )}

                <div className="mt-7 flex items-start gap-3 rounded-xl border border-green-100 bg-white p-5 text-sm text-gray-600">

                    <Info size={21} className="shrink-0 text-green-700" />

                    {t(
                        "This is a preliminary rule-based assessment, not an official eligibility decision or guarantee of compensation.",
                        "ही नियमांवर आधारित प्राथमिक तपासणी आहे. हा अधिकृत पात्रतेचा निर्णय किंवा नुकसानभरपाईची हमी नाही."
                    )}

                </div>

            </div>

        </main>
    );
}
