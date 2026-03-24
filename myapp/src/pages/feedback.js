//feedback.js
import React, { useState, useEffect, useRef } from "react";
import HeaderNavbar from "../components/HeaderNavbar";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import Swal from "sweetalert2";
import { useTranslation } from "react-i18next";

// Add keyboard imports
import Keyboard from "react-simple-keyboard";
import "react-simple-keyboard/build/css/index.css";

// Hindi keyboard layout
const hindiLayout = {
  default: [
    "१ २ ३ ४ ५ ६ ७ ८ ९ ० {bksp}",
    "क ख ग घ ङ च छ ज झ ञ",
    "ट ठ ड ढ ण त थ द ध न",
    "प फ ब भ म य र ल व",
    "श ष स ह",
    "ा ि ी ु ू े ै ो ौ ं ः",
    "{space} {del}"
  ]
};

export default function ParentRegister() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [registerOpen, setRegisterOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const { t, i18n } = useTranslation();
  const isHindi = i18n.language === "hi";
  const registerRef = useRef(null);
  const moreRef = useRef(null);

  // Keyboard state
  const [showKeyboard, setShowKeyboard] = useState(false);
  const [activeInput, setActiveInput] = useState(null);

  const [loading, setLoading] = useState(false);

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  useEffect(() => {
    function handleClickOutside(event) {
      if (registerRef.current && !registerRef.current.contains(event.target))
        setRegisterOpen(false);
      if (moreRef.current && !moreRef.current.contains(event.target))
        setMoreOpen(false);
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    feedbackType: "Suggestion",
    message: ""
  });

  const [errors, setErrors] = useState({});

  // Keyboard change handler
  const onKeyboardChange = (input) => {
    if (!activeInput) return;
    if (!isHindi) return;

    setFormData((prev) => ({
      ...prev,
      [activeInput]: input
    }));
  };

  // ================= HANDLE CHANGE =================
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));

    let error = "";

    if (!value.trim()) {
      error = t(`feedback.errors.${name}Required`);
    }

    if (name === "email") {
      if (!value.trim()) {
        error = t("feedback.errors.emailInvalid");
      } else if (!emailRegex.test(value)) {
        error = t("feedback.errors.emailInvalid");
      }
    }

    setErrors((prev) => ({
      ...prev,
      [name]: error
    }));
  };

  // ================= HANDLE SUBMIT =================
  const handleSubmit = async (e) => {
    e.preventDefault();

    let newErrors = {};

    if (!formData.name.trim()) newErrors.name = t("feedback.errors.nameRequired");
    if (!formData.email.trim()) {
      newErrors.email = t("feedback.errors.emailRequired");
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = t("feedback.errors.emailInvalid");
    }
    if (!formData.message.trim())
      newErrors.message = t("feedback.errors.messageRequired");

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/feedback/submit",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(formData)
        }
      );

      const data = await response.json();

      if (data.success) {
        Swal.fire({
          icon: "success",
          title: t("feedback.successTitle"),
          text: t("feedback.successMessage"),       
          confirmButtonColor: "#8B5E3C"
        });

        setFormData({
          name: "",
          email: "",
          feedbackType: "Suggestion",
          message: ""
        });

        setErrors({});
      } else {
        Swal.fire(
          t("feedback.errorTitle"),
          data.message || t("feedback.errorMessage"),
          "error"
        );
      }
    } catch (error) {
      console.error("Feedback submit error:", error);
      Swal.fire(
        t("feedback.errorTitle"),
        t("feedback.serverError"),
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen font-sans bg-gradient-to-br from-[#f9ede3] via-[#f5e3d1] to-[#e7c9a9] flex flex-col">
      <HeaderNavbar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        registerOpen={registerOpen}
        setRegisterOpen={setRegisterOpen}
        moreOpen={moreOpen}
        setMoreOpen={setMoreOpen}
        registerRef={registerRef}
        moreRef={moreRef}
      />

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <Sidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      <main className="flex-grow w-full max-w-5xl mx-auto px-6 py-16 text-brown">
        <h2 className="text-4xl md:text-5xl mb-12 text-center font-extrabold">
          {t("feedback.title")}
        </h2>

        <form
          onSubmit={handleSubmit}
          className="bg-brown/20 p-12 rounded-3xl shadow-2xl space-y-8 max-w-3xl mx-auto"
        >
          {/* Name with keyboard */}
          <div>
            <label>{t("feedback.name")} *</label>
            <div className="relative">
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                onFocus={() => setActiveInput("name")}
                className={`w-full p-3 rounded pr-32 ${
                  errors.name ? "border-red-500" : ""
                }`}
              />
              {isHindi && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveInput("name");
                    setShowKeyboard(true);
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold rounded-lg shadow"
                >
                  हिंदी कीबोर्ड खोलें
                </button>
              )}
            </div>
            {errors.name && <p className="text-red-600">{errors.name}</p>}
          </div>

          {/* Email */}
          <div>
            <label>Email *</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={`w-full p-3 rounded ${
                errors.email ? "border-red-500" : ""
              }`}
            />
            {errors.email && <p className="text-red-600">{errors.email}</p>}
          </div>

          {/* Feedback Type */}
          <div>
            <label>{t("feedback.type")}</label>
            <select
              name="feedbackType"
              value={formData.feedbackType}
              onChange={handleChange}
              className="w-full p-3 rounded"
            >
              <option value="Suggestion">{t("feedback.types.suggestion")}</option>
              <option value="Bug Report">{t("feedback.types.bug")}</option>
              <option value="Compliment">{t("feedback.types.compliment")}</option>
              <option value="Other">{t("feedback.types.other")}</option>
            </select>
          </div>

          {/* Message with keyboard */}
          <div>
            <label>{t("feedback.message")} *</label>
            <div className="relative">
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                onFocus={() => setActiveInput("message")}
                rows="5"
                className={`w-full p-3 rounded pr-32 ${
                  errors.message ? "border-red-500" : ""
                }`}
              />
              {isHindi && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveInput("message");
                    setShowKeyboard(true);
                  }}
                  className="absolute right-2 top-12 transform -translate-y-1/2 flex items-center gap-1 px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold rounded-lg shadow"
                >
                  हिंदी कीबोर्ड खोलें
                </button>
              )}
            </div>
            {errors.message && (
              <p className="text-red-600">{errors.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#8B5E3C] text-white rounded-full"
          >
            {loading ? t("feedback.submitting") : t("feedback.submit")}
          </button>
        </form>
      </main>

      {/* Hindi Keyboard Modal */}
      {showKeyboard && isHindi && (
        <div className="fixed bottom-0 left-0 right-0 bg-white shadow-2xl p-4 z-50">
          <Keyboard
            layout={hindiLayout}
            onChange={onKeyboardChange}
            inputName={activeInput}
            input={formData[activeInput] || ""}
          />

          <div className="flex justify-end mt-2">
            <button
              type="button"
              onClick={() => setShowKeyboard(false)}
              className="px-4 py-2 bg-brown text-white rounded-lg"
            >
              कीबोर्ड छुपाएं
            </button>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}