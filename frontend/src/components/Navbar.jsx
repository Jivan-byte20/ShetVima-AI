
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Globe, Menu, X } from "lucide-react";
import { NavLink, Link } from "react-router-dom";

export default function Navbar() {
    const { t, i18n } = useTranslation();
    const [menuOpen, setMenuOpen] = useState(false);

    const language = i18n.language === "en" ? "en" : "mr";

    const changeLanguage = (lang) => {
        i18n.changeLanguage(lang);
        localStorage.setItem("shetvima-language", lang);
        document.documentElement.lang = lang;
    };

    const links = [
        { path: "/", label: "home" },
        { path: "/assistant", label: "assistant" },
        { path: "/policy", label: "policy" },
        { path: "/damage", label: "damage" },
        { path: "/eligibility", label: "eligibility" }
    ];

    return (
        <header className="sticky top-0 z-50 bg-white border-b border-green-100 shadow-sm">
            <div className="max-w-[1440px] mx-auto px-4 lg:px-8 min-h-24 flex items-center justify-between gap-5">

                <Link
                    to="/"
                    className="shrink-0 flex items-center justify-center w-44 sm:w-56 h-24"
                >
                    <img
                        src={`/assets/logo/logo-${language === "mr" ? "marathi" : "english"}.png`}
                        alt={t("brand")}
                        className="w-full h-20 object-contain"
                        style={{
                            transform: language === "en"
                                ? "scale(1.20)"
                                : "scale(1)"
                        }}
                    />
                </Link>

                <nav className="hidden xl:flex items-center gap-6">
                    {links.map((link) => (
                        <NavLink
                            key={link.path}
                            to={link.path}
                            end={link.path === "/"}
                            className={({ isActive }) =>
                                `text-sm font-semibold transition-colors ${
                                    isActive
                                        ? "text-green-700 border-b-2 border-green-700 pb-2"
                                        : "text-gray-600 hover:text-green-700"
                                }`
                            }
                        >
                            {t(link.label)}
                        </NavLink>
                    ))}
                </nav>

                <div className="flex items-center gap-3">
                    <Globe
                        size={19}
                        className="hidden sm:block text-green-800"
                    />

                    <div className="flex rounded-lg border border-green-800 overflow-hidden">
                        <button
                            onClick={() => changeLanguage("mr")}
                            aria-pressed={language === "mr"}
                            className={`px-3 py-2 text-sm font-semibold transition-all ${
                                language === "mr"
                                    ? "bg-[#0B3D20] text-white"
                                    : "bg-white text-[#0B3D20]"
                            }`}
                        >
                            मराठी
                        </button>

                        <button
                            onClick={() => changeLanguage("en")}
                            aria-pressed={language === "en"}
                            className={`px-3 py-2 text-sm font-semibold transition-all ${
                                language === "en"
                                    ? "bg-[#0B3D20] text-white"
                                    : "bg-white text-[#0B3D20]"
                            }`}
                        >
                            English
                        </button>
                    </div>

                    <button
                        onClick={() => setMenuOpen(!menuOpen)}
                        aria-label={language === "mr" ? "मेनू" : "Menu"}
                        aria-expanded={menuOpen}
                        className="xl:hidden text-green-900"
                    >
                        {menuOpen ? <X size={26} /> : <Menu size={26} />}
                    </button>
                </div>
            </div>

            {menuOpen && (
                <nav className="xl:hidden border-t border-green-100 bg-white px-6 py-4 flex flex-col gap-4">
                    {links.map((link) => (
                        <NavLink
                            key={link.path}
                            to={link.path}
                            onClick={() => setMenuOpen(false)}
                            className="font-medium text-green-900"
                        >
                            {t(link.label)}
                        </NavLink>
                    ))}
                </nav>
            )}
        </header>
    );
}
