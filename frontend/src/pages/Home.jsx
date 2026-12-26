
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import {
    Mic,
    FileText,
    Camera,
    ShieldCheck,
    ArrowRight,
    Sprout,
    Upload,
    BrainCircuit,
    ClipboardCheck,
    Languages,
    Info,
    Sparkles
} from "lucide-react";

export default function Home() {
    const { i18n } = useTranslation();
    const mr = i18n.language !== "en";

    const services = [
        {
            icon: Mic,
            path: "/assistant",
            color: "bg-green-100 text-green-800",
            title: mr ? "AI सहाय्यक" : "AI Assistant",
            description: mr
                ? "पीक विम्याबद्दल तुमचे प्रश्न विचारा आणि सोप्या भाषेत मार्गदर्शन मिळवा."
                : "Ask questions about crop insurance and receive easy-to-understand guidance."
        },
        {
            icon: FileText,
            path: "/policy",
            color: "bg-blue-100 text-blue-700",
            title: mr ? "विमा पॉलिसी विश्लेषण" : "Policy Analysis",
            description: mr
                ? "तुमची विमा पॉलिसी अपलोड करा आणि त्यातील नियम व अटी समजून घ्या."
                : "Upload your insurance policy and understand its terms and conditions."
        },
        {
            icon: Camera,
            path: "/damage",
            color: "bg-orange-100 text-orange-700",
            title: mr ? "पीक नुकसान विश्लेषण" : "Crop Damage Analysis",
            description: mr
                ? "पिकाचा फोटो अपलोड करा आणि AI द्वारे प्राथमिक निरीक्षण मिळवा."
                : "Upload a crop photograph and receive a preliminary AI assessment."
        },
        {
            icon: ShieldCheck,
            path: "/eligibility",
            color: "bg-purple-100 text-purple-700",
            title: mr ? "विमा पात्रता तपासा" : "Eligibility Checker",
            description: mr
                ? "तुमच्या पिकाची आणि विम्याची माहिती देऊन प्राथमिक पात्रता तपासा."
                : "Provide your crop and insurance details for a preliminary eligibility check."
        }
    ];

    const steps = [
        {
            icon: Upload,
            title: mr ? "माहिती द्या" : "Provide Information",
            description: mr
                ? "प्रश्न विचारा, फोटो किंवा पॉलिसी अपलोड करा."
                : "Ask a question or upload a photo or policy."
        },
        {
            icon: BrainCircuit,
            title: mr ? "AI विश्लेषण" : "AI Analysis",
            description: mr
                ? "AI तुमच्या माहितीचे विश्लेषण करेल."
                : "AI analyzes the information you provide."
        },
        {
            icon: ClipboardCheck,
            title: mr ? "मार्गदर्शन मिळवा" : "Get Guidance",
            description: mr
                ? "पुढील योग्य पावले समजून घ्या."
                : "Understand the recommended next steps."
        }
    ];

    return (
        <main className="bg-[#F5F8F4]">

            <section className="relative overflow-hidden bg-gradient-to-br from-[#062C17] via-[#0B3D20] to-[#236B38] text-white">

                <div className="absolute -top-32 -right-24 w-96 h-96 rounded-full bg-green-400/10" />
                <div className="absolute -bottom-40 -left-20 w-96 h-96 rounded-full bg-lime-300/10" />

                <div className="relative max-w-7xl mx-auto px-6 lg:px-12 py-20 lg:py-28 grid lg:grid-cols-2 items-center gap-12">

                    <div>
                        <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-2 text-sm text-green-100 mb-7">
                            <Sparkles size={17} />
                            {mr
                                ? "शेतकऱ्यांसाठी AI आधारित डिजिटल सहाय्यक"
                                : "AI-powered digital assistant for farmers"}
                        </div>

                        <h1 className="text-5xl lg:text-7xl font-bold leading-tight">
                            {mr ? "शेतविमा" : "ShetVima"}
                            <span className="text-[#A3E635]"> AI</span>
                        </h1>

                        <h2 className="mt-6 text-2xl lg:text-4xl font-semibold leading-relaxed text-green-50">
                            {mr
                                ? "तुमच्या कष्टाचा, तुमच्या हक्काचा साथीदार."
                                : "Supporting your hard work. Protecting your rights."}
                        </h2>

                        <p className="mt-6 text-green-100/90 text-lg leading-relaxed max-w-xl">
                            {mr
                                ? "पीक विमा समजून घ्या, पिकाच्या नुकसानीचे प्राथमिक विश्लेषण करा आणि विमा दाव्यासाठी योग्य मार्गदर्शन मिळवा."
                                : "Understand crop insurance, assess visible crop damage and receive guidance for your insurance claim."}
                        </p>

                        <div className="flex flex-wrap gap-4 mt-9">
                            <Link
                                to="/assistant"
                                className="inline-flex items-center gap-3 bg-[#A3E635] hover:bg-lime-300 text-[#0B3D20] font-bold px-7 py-4 rounded-xl transition-all"
                            >
                                <Mic size={21} />
                                {mr ? "AI सोबत बोला" : "Talk to AI"}
                                <ArrowRight size={19} />
                            </Link>

                            <a
                                href="#services"
                                className="inline-flex items-center gap-2 border border-white/40 hover:bg-white/10 px-7 py-4 rounded-xl font-semibold transition-all"
                            >
                                {mr ? "सेवा पहा" : "Explore Services"}
                            </a>
                        </div>
                    </div>

                    <div className="flex justify-center">
                        <div className="relative w-full max-w-md bg-white rounded-3xl p-8 shadow-2xl">
                            <img
                                src={`/assets/logo/logo-${mr ? "marathi" : "english"}.png`}
                                alt={mr ? "शेतविमा AI" : "ShetVima AI"}
                                className="w-full h-52 object-contain"
                            />

                            <div className="grid grid-cols-2 gap-3 mt-5">
                                <div className="bg-green-50 rounded-xl p-4 text-green-900 text-center">
                                    <Sprout className="mx-auto mb-2" size={28} />
                                    <p className="font-semibold text-sm">
                                        {mr ? "शेतकरी केंद्रित" : "Farmer First"}
                                    </p>
                                </div>

                                <div className="bg-green-50 rounded-xl p-4 text-green-900 text-center">
                                    <Languages className="mx-auto mb-2" size={28} />
                                    <p className="font-semibold text-sm">
                                        {mr ? "मराठी आणि English" : "Marathi & English"}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </section>

            <section
                id="services"
                className="max-w-7xl mx-auto px-6 lg:px-12 py-20"
            >
                <div className="text-center mb-12">
                    <span className="text-green-700 font-semibold text-sm tracking-wide">
                        {mr ? "आमच्या सेवा" : "OUR SERVICES"}
                    </span>

                    <h2 className="text-3xl lg:text-4xl font-bold text-[#0B3D20] mt-3">
                        {mr
                            ? "तुमच्या प्रत्येक प्रश्नासाठी मदत"
                            : "Support for Every Step"}
                    </h2>

                    <p className="text-gray-600 mt-4">
                        {mr
                            ? "पीक विम्यासाठी चार महत्त्वाच्या AI सेवा, एकाच ठिकाणी."
                            : "Four essential AI-powered crop insurance services in one place."}
                    </p>
                </div>

                <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-6">
                    {services.map((service) => {
                        const Icon = service.icon;

                        return (
                            <Link
                                key={service.path}
                                to={service.path}
                                className="group bg-white border border-green-100 rounded-2xl p-7 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
                            >
                                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${service.color}`}>
                                    <Icon size={28} />
                                </div>

                                <h3 className="text-xl font-bold text-[#0B3D20] mt-6">
                                    {service.title}
                                </h3>

                                <p className="text-gray-600 text-sm leading-7 mt-3 mb-6 flex-1">
                                    {service.description}
                                </p>

                                <div className="flex items-center gap-2 text-green-700 font-semibold text-sm">
                                    {mr ? "सुरू करा" : "Get Started"}
                                    <ArrowRight
                                        size={18}
                                        className="group-hover:translate-x-1 transition-transform"
                                    />
                                </div>
                            </Link>
                        );
                    })}
                </div>
            </section>

            <section className="bg-white border-y border-green-100">
                <div className="max-w-7xl mx-auto px-6 lg:px-12 py-16">

                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold text-[#0B3D20]">
                            {mr ? "हे कसे काम करते?" : "How It Works"}
                        </h2>

                        <p className="mt-3 text-gray-600">
                            {mr
                                ? "फक्त तीन सोप्या पायऱ्या"
                                : "Just three simple steps"}
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {steps.map((step, index) => {
                            const Icon = step.icon;

                            return (
                                <div
                                    key={index}
                                    className="relative text-center bg-[#F5F8F4] rounded-2xl p-8"
                                >
                                    <span className="absolute top-4 left-4 text-4xl font-bold text-green-200">
                                        0{index + 1}
                                    </span>

                                    <div className="w-16 h-16 bg-[#0B3D20] text-white rounded-2xl flex items-center justify-center mx-auto">
                                        <Icon size={30} />
                                    </div>

                                    <h3 className="text-xl font-bold mt-5 text-green-950">
                                        {step.title}
                                    </h3>

                                    <p className="text-gray-600 mt-3 leading-relaxed">
                                        {step.description}
                                    </p>
                                </div>
                            );
                        })}
                    </div>

                </div>
            </section>

            <section className="max-w-7xl mx-auto px-6 lg:px-12 py-12">
                <div className="flex items-start gap-4 bg-amber-50 border border-amber-200 rounded-2xl p-6">

                    <Info className="text-amber-700 shrink-0" size={24} />

                    <div>
                        <h3 className="font-bold text-amber-900">
                            {mr ? "महत्त्वाची सूचना" : "Important Notice"}
                        </h3>

                        <p className="text-amber-900/80 text-sm leading-7 mt-2">
                            {mr
                                ? "शेतविमा AI हे मार्गदर्शन देणारे साधन आहे. हे अधिकृत सरकारी किंवा विमा कंपनीचे व्यासपीठ नाही. अंतिम पात्रता, नुकसान मूल्यांकन आणि दावा मंजुरी संबंधित अधिकृत संस्थेच्या नियमांनुसार ठरते."
                                : "ShetVima AI is an informational assistance tool, not an official government or insurance platform. Final eligibility, damage assessment and claim approval are determined by the relevant authorized institutions."}
                        </p>
                    </div>

                </div>
            </section>

            <footer className="bg-[#062C17] text-green-100">
                <div className="max-w-7xl mx-auto px-6 lg:px-12 py-9 flex flex-col md:flex-row items-center justify-between gap-5">

                    <div className="text-center md:text-left">
                        <h3 className="text-xl font-bold text-white">
                            {mr ? "शेतविमा AI" : "ShetVima AI"}
                        </h3>

                        <p className="text-sm mt-2 text-green-200">
                            {mr
                                ? "तुमच्या कष्टाचा, तुमच्या हक्काचा साथीदार."
                                : "Supporting your hard work. Protecting your rights."}
                        </p>
                    </div>

                    <p className="text-sm text-green-200">
                        © 2026 Team ShetVima AI. All Rights Reserved.
                    </p>

                </div>
            </footer>

        </main>
    );
}
