
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Assistant from "./pages/Assistant";
import Policy from "./pages/Policy";
import Damage from "./pages/Damage";
import Eligibility from "./pages/Eligibility";

export default function App() {
    return (
        <div className="min-h-screen bg-[#F5F8F4]">

            <Navbar />

            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/assistant" element={<Assistant />} />
                <Route path="/policy" element={<Policy />} />
                <Route path="/damage" element={<Damage />} />
                <Route path="/eligibility" element={<Eligibility />} />
            </Routes>

        </div>
    );
}
