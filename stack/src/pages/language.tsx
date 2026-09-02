import MainLayout from "@/layout/MainLayout";
import { useAuth } from "@/lib/AuthContext";
import axiosInstance from "@/lib/axiosinstance";
import { useState } from "react";

const languages = [
  { code: "english", label: "English 🇬🇧" },
  { code: "spanish", label: "Spanish 🇪🇸" },
  { code: "hindi", label: "Hindi 🇮🇳" },
  { code: "portuguese", label: "Portuguese 🇧🇷" },
  { code: "chinese", label: "Chinese 🇨🇳" },
  { code: "french", label: "French 🇫🇷" },
];

const translations: { [key: string]: { [key: string]: string } } = {
  english: { home: "Home", questions: "Questions", users: "Users", welcome: "Welcome to CodeQuest!" },
  spanish: { home: "Inicio", questions: "Preguntas", users: "Usuarios", welcome: "¡Bienvenido a CodeQuest!" },
  hindi: { home: "होम", questions: "प्रश्न", users: "उपयोगकर्ता", welcome: "CodeQuest में आपका स्वागत है!" },
  portuguese: { home: "Início", questions: "Perguntas", users: "Usuários", welcome: "Bem-vindo ao CodeQuest!" },
  chinese: { home: "主页", questions: "问题", users: "用户", welcome: "欢迎来到 CodeQuest!" },
  french: { home: "Accueil", questions: "Questions", users: "Utilisateurs", welcome: "Bienvenue sur CodeQuest!" },
};

export default function LanguagePage() {
  const { user } = useAuth();
  const [selectedLang, setSelectedLang] = useState("english");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [message, setMessage] = useState("");
  const [currentLang, setCurrentLang] = useState("english");
  const [method, setMethod] = useState("");

  const handleRequestOTP = async () => {
    try {
      const res = await axiosInstance.post("/language/request", {
        userId: user?._id,
        language: selectedLang,
      });
      setGeneratedOtp(res.data.otp);
      setMethod(res.data.method);
      setOtpSent(true);
      setMessage(res.data.message);
    } catch (err: any) {
      setMessage(err.response?.data?.message || "Something went wrong");
    }
  };

  const handleVerifyOTP = async () => {
    try {
      const res = await axiosInstance.post("/language/verify", {
        userId: user?._id,
        otp,
        language: selectedLang,
      });
      setCurrentLang(selectedLang);
      setOtpSent(false);
      setOtp("");
      setMessage(res.data.message);
    } catch (err: any) {
      setMessage(err.response?.data?.message || "Invalid OTP");
    }
  };

  const t = translations[currentLang];

  return (
    <MainLayout>
      <div className="max-w-2xl mx-auto p-4">
        <h1 className="text-2xl font-bold mb-2">{t.welcome}</h1>
        <p className="text-gray-500 text-sm mb-6">Current language: <strong>{currentLang}</strong></p>

        {/* Language Selector */}
        <div className="bg-white border rounded-lg p-4 mb-6">
          <h2 className="font-semibold mb-3">Select Language</h2>
          <div className="grid grid-cols-2 gap-2 mb-4">
            {languages.map((lang) => (
              <button
                key={lang.code}
                onClick={() => { setSelectedLang(lang.code); setOtpSent(false); setMessage(""); }}
                className={`p-3 rounded border text-sm font-medium ${
                  selectedLang === lang.code
                    ? "bg-orange-500 text-white border-orange-500"
                    : "bg-white text-gray-700 hover:bg-gray-50"
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>

          {selectedLang !== currentLang && (
            <div>
              <p className="text-sm text-gray-600 mb-3">
                {selectedLang === "french"
                  ? "🔐 French requires email OTP verification"
                  : "📱 Requires mobile OTP verification"}
              </p>

              {!otpSent ? (
                <button
                  onClick={handleRequestOTP}
                  className="w-full bg-blue-600 text-white py-2 rounded text-sm"
                >
                  Send OTP & Switch to {selectedLang}
                </button>
              ) : (
                <div>
                  <p className="text-sm text-green-600 mb-2">{message}</p>
                  {generatedOtp && (
                    <p className="text-sm bg-yellow-50 border border-yellow-200 p-2 rounded mb-2">
                      🧪 Test OTP: <strong>{generatedOtp}</strong> (via {method})
                    </p>
                  )}
                  <input
                    type="text"
                    placeholder="Enter OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    className="w-full border rounded p-2 text-sm mb-2"
                  />
                  <button
                    onClick={handleVerifyOTP}
                    className="w-full bg-green-600 text-white py-2 rounded text-sm"
                  >
                    Verify OTP & Apply Language
                  </button>
                </div>
              )}
            </div>
          )}

          {message && !otpSent && (
            <p className={`text-sm mt-2 ${message.includes("success") ? "text-green-600" : "text-red-600"}`}>
              {message}
            </p>
          )}
        </div>

        {/* Preview */}
        <div className="bg-white border rounded-lg p-4">
          <h2 className="font-semibold mb-3">Preview Translation</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between border-b pb-2">
              <span className="text-gray-500">Home</span>
              <span className="font-medium">{t.home}</span>
            </div>
            <div className="flex justify-between border-b pb-2">
              <span className="text-gray-500">Questions</span>
              <span className="font-medium">{t.questions}</span>
            </div>
            <div className="flex justify-between border-b pb-2">
              <span className="text-gray-500">Users</span>
              <span className="font-medium">{t.users}</span>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}