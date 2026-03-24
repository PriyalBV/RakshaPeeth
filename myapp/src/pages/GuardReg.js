// src/pages/GuardRegister.js
import React, { useState, useEffect, useRef } from "react";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import { Link } from "react-router-dom";
import HeaderNavbar from "../components/HeaderNavbar";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { useTranslation } from "react-i18next";

import Keyboard from "react-simple-keyboard";
import "react-simple-keyboard/build/css/index.css";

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


// import LanguageToggle from "../components/LanguageToggle";

const MySwal = withReactContent(Swal);

// validation helpers
// name validation: only alphabets and single spaces between words
function validateName(name) {
  if (!name) return false;
  const trimmed = name.trim();

  
  const re = /^[A-Za-z\u0900-\u097F]+(?: [A-Za-z\u0900-\u097F]+)*$/;
  return re.test(trimmed);
}

function validateEmail(email) {
  if (!email) return true; // optional by design
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;
  return re.test(email);
}

function validatePhone(phone) {
  const digits = phone.replace(/\D/g, "");
  return digits.length === 10 && /^\d{10}$/.test(digits);
}

function passwordRules(password) {
  const rules = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
  };
  const score = Object.values(rules).filter(Boolean).length;
  return { rules, score };
}

// small icon component for tick/cross
const Icon = ({ ok }) =>
  ok ? (
    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-green-100 text-green-700">
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round"></path>
      </svg>
    </span>
  ) : (
    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-red-100 text-red-700">
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M6 18L18 6M6 6l12 12" strokeLinecap="round" strokeLinejoin="round"></path>
      </svg>
    </span>
  );

export default function GuardRegister() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [registerOpen, setRegisterOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const registerRef = useRef(null);
  const moreRef = useRef(null);

  //for keyboard
  const [showKeyboard, setShowKeyboard] = useState(false);
  const [activeInput, setActiveInput] = useState(null); 

  const { t } = useTranslation();

  const { i18n } = useTranslation();
  const isHindi = i18n.language === "hi";

  const [formData, setFormData] = useState({
      firstName: "",
      lastName: "",
      gender: "",
      email: "",
      password: "",
      phone: "",
    });

  useEffect(() => {
    function handleClickOutside(event) {
      if (registerRef.current && !registerRef.current.contains(event.target)) setRegisterOpen(false);
      if (moreRef.current && !moreRef.current.contains(event.target)) setMoreOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  
  const [touched, setTouched] = useState({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [loading, setLoading] = useState(false);

  const emailValid = validateEmail(formData.email);
  const phoneValid = validatePhone(formData.phone);
  const pw = passwordRules(formData.password);
  const passwordValid = pw.score === 4;
  const firstNameValid = validateName(formData.firstName);
  const lastNameValid = validateName(formData.lastName);
  const formValid =
  firstNameValid &&
  lastNameValid &&
  formData.gender.length > 0 &&   // ✅ ADDED
  passwordValid &&
  phoneValid &&
  emailValid;


  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((s) => ({ ...s, [name]: value }));
  };

  const handleBlur = (e) => {
    setTouched((s) => ({ ...s, [e.target.name]: true }));
  };

  const onKeyboardChange = (input) => {
    if (!activeInput) return;

    if (!isHindi) return;   // ⭐ important

    setFormData((prev) => ({
      ...prev,
      [activeInput]: input
    }));
  };

  const showError = (title, text) => {
    MySwal.fire({
      icon: "error",
      title,
      text,
      confirmButtonColor: "#8B5E3C",
    });
  };

  const showSuccess = (title, text) => {
    MySwal.fire({
      icon: "success",
      title,
      text,
      showConfirmButton: true,
      confirmButtonColor: "#8B5E3C",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitAttempted(true);

    if (!formValid) {
      showError(
        t("guardRegister.errors.fixRequired"),
        t("guardRegister.errors.fillRequired")
      );
      return;
    }

    if (formData.phone.length !== 10) {
      alert("Phone number must be exactly 10 digits");
      return;
    }

    setLoading(true);

    const payload = {
  firstName: formData.firstName.trim(),
  lastName: formData.lastName.trim(),
  gender: formData.gender,        // ✅ ADDED
  email: formData.email ? formData.email.trim().toLowerCase() : null,
  phone: formData.phone,
  password: formData.password,
  
};

    try {
      const res = await fetch("http://localhost:5000/api/guard/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        const message = data.msg || data.error || "Registration failed";
        showError("Registration failed", message);
        setLoading(false);
        return;
      }
MySwal.fire({
  icon: "success",
  title: t("guardRegister.success.registered"),
  html: `
    <div style="text-align:left">
      <p><strong>${t("guardRegister.success.assignedId")}</strong></p>
      <p style="font-size:22px;font-weight:700;color:#8B5E3C">
        ${data.guardId}
      </p>
      <p style="margin-top:10px;color:#555">
        ${t("guardRegister.success.rememberId")}
      </p>
    </div>
  `,
  confirmButtonColor: "#8B5E3C",
});

      setFormData({
  firstName: "",
  lastName: "",
  gender: "",          // ✅ ADDED
  email: "",
  password: "",
  phone: "",
});

      setTouched({});
      setSubmitAttempted(false);
      setLoading(false);
    } catch (err) {
      console.error("Guard registration network error:", err);
      showError(
        t("guardRegister.errors.networkError"),
        t("guardRegister.errors.networkMessage")
      );      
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
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 transition-opacity"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      <main className="flex-grow w-full max-w-5xl mx-auto px-6 py-16 text-brown">
        <h2 className="text-4xl md:text-5xl mb-12 text-center bg-clip-text text-transparent bg-gradient-to-r from-[#C79A63] via-[#8B5E3C] to-[#4B2E1E] font-extrabold tracking-wide leading-relaxed pb-2">
          {t("guardRegister.title")}
        </h2>



        <form
          onSubmit={handleSubmit}
          className="bg-brown/20 p-10 md:p-12 rounded-3xl shadow-2xl space-y-6 max-w-3xl mx-auto"
          noValidate
        >
        <label className="relative">
        <div className="flex items-center justify-between mb-2 font-semibold text-sm uppercase text-brown/80">
          <span>
            {t("guardRegister.firstName")} <span className="text-red-600">*</span>
          </span>
          <Icon ok={firstNameValid} />
        </div>

        <div className="relative">
          <input
            type="text"
            name="firstName"
            value={formData.firstName}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                firstName: e.target.value
              }))
            }
            onBlur={handleBlur}
            onFocus={() => setActiveInput("firstName")}
            required
            className={`w-full px-4 py-3 pr-32 rounded-xl border ${
              (touched.firstName || submitAttempted) && formData.firstName.trim().length === 0
                ? "border-red-500"
                : "border-brown/50"
            } focus:outline-none focus:ring-2 focus:ring-brown/70`}
          />

          {isHindi && (
            <button
              type="button"
              onClick={() => {
                setActiveInput("firstName");
                setShowKeyboard(true);
              }}
              className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold rounded-lg shadow"
            >
              हिंदी कीबोर्ड खोलें
            </button>
          )}
        </div>

        {(touched.firstName || submitAttempted) &&
          formData.firstName.trim().length === 0 && (
            <p className="text-red-600 text-sm mt-1">
              {t("guardRegister.errors.firstNameRequired")}
            </p>
          )}
      </label>

          {/* Last Name */}
          <label className="relative">
          <div className="flex items-center justify-between mb-2 font-semibold text-sm uppercase text-brown/80">
            <span>
              {t("guardRegister.lastName")} <span className="text-red-600">*</span>
            </span>
            <Icon ok={lastNameValid} />
          </div>

          <div className="relative">
            <input
              type="text"
              name="lastName"
              value={formData.lastName}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  lastName: e.target.value
                }))
              }
              onBlur={handleBlur}
              onFocus={() => setActiveInput("lastName")}
              required
              className={`w-full px-4 py-3 pr-32 rounded-xl border ${
                (touched.lastName || submitAttempted) && formData.lastName.trim().length === 0
                  ? "border-red-500"
                  : "border-brown/50"
              } focus:outline-none focus:ring-2 focus:ring-brown/70`}
            />

            {isHindi && (
              <button
                type="button"
                onClick={() => {
                  setActiveInput("lastName");
                  setShowKeyboard(true);
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold rounded-lg shadow"
              >
                 हिंदी कीबोर्ड खोलें
              </button>
            )}
          </div>

          {(touched.lastName || submitAttempted) &&
            formData.lastName.trim().length === 0 && (
              <p className="text-red-600 text-sm mt-1">
                {t("guardRegister.errors.lastNameRequired")}
              </p>
            )}
        </label>


            {/* Gender */}
<label className="relative">
  <div className="flex items-center justify-between mb-2 font-semibold text-sm uppercase text-brown/80">
    <span>{t("guardRegister.gender")} <span className="text-red-600">*</span></span>
    <Icon ok={formData.gender.length > 0} />
  </div>

  <select
    name="gender"
    value={formData.gender}
    onChange={handleChange}
    onBlur={handleBlur}
    required
    className={`w-full px-4 py-3 rounded-xl border ${
      (touched.gender || submitAttempted) && !formData.gender
        ? "border-red-500"
        : "border-brown/50"
    } focus:outline-none focus:ring-2 focus:ring-brown/70`}
  >
    <option value="">{t("guardRegister.selectGender")}</option>
    <option value="Male">{t("guardRegister.male")}</option>
    <option value="Female">{t("guardRegister.female")}</option>
    <option value="Other">{t("guardRegister.other")}</option>
  </select>

  {(touched.gender || submitAttempted) && !formData.gender && (
    <p className="text-red-600 text-sm mt-1">{t("guardRegister.errors.genderRequired")}</p>
  )}
</label>

          {/* Email (optional) */}
          <label className="relative">
            <div className="flex items-center justify-between mb-2 font-semibold text-sm uppercase text-brown/80">
              <span>
                {t("guardRegister.emailAddress")}{" "}
                <span className="text-brown/60 text-xs">
                  {t("guardRegister.optional")}
                </span>
              </span>
              <Icon ok={formData.email.length === 0 ? false : emailValid} />
            </div>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur}
              className={`w-full px-4 py-3 rounded-xl border ${ (touched.email || submitAttempted) && formData.email && !emailValid ? "border-red-500" : "border-brown/50" } focus:outline-none focus:ring-2 focus:ring-brown/70`}
            />
            {(submitAttempted && formData.email && !emailValid) && (
              <p className="text-red-600 text-sm mt-1">{t("guardRegister.errors.invalidEmail")}</p>
            )}
          </label>

          {/* Password */}
          <label className="relative">
            <div className="flex items-center justify-between mb-2 font-semibold text-sm uppercase text-brown/80">
                <span>{t("guardRegister.password")} <span className="text-red-600">*</span></span>              <Icon ok={formData.password.length > 0 && passwordValid} />
            </div>
            <input
              type="password"
              placeholder={t("guardRegister.passwordPlaceholder")}
              name="password"
              value={formData.password}
              onChange={handleChange}
              onBlur={handleBlur}
              required
              className={`w-full px-4 py-3 rounded-xl border ${ (touched.password || submitAttempted) && !passwordValid ? "border-red-500" : "border-brown/50" } focus:outline-none focus:ring-2 focus:ring-brown/70`}
              autoComplete="new-password"
            />
            <div className="mt-2 text-sm">
              <div>{t("guardRegister.passwordStrength")}: <strong>{[
                    t("guardRegister.veryWeak"),
                    t("guardRegister.weak"),
                    t("guardRegister.okay"),
                    t("guardRegister.good"),
                    t("guardRegister.strong")
                  ][pw.score]}</strong>
              </div>
              <ul className="ml-4 list-disc text-brown/70">
                <li className={pw.rules.length ? "text-green-700" : "text-red-600"}>{t("guardRegister.minChars")}</li>
                <li className={pw.rules.uppercase ? "text-green-700" : "text-red-600"}>{t("guardRegister.oneUppercase")}</li>
                <li className={pw.rules.number ? "text-green-700" : "text-red-600"}>{t("guardRegister.oneNumber")}</li>
                <li className={pw.rules.special ? "text-green-700" : "text-red-600"}>{t("guardRegister.oneSpecial")}</li>
              </ul>
            </div>
          </label>

          {/* Phone */}
          <label className="relative">
            <div className="flex items-center justify-between mb-2 font-semibold text-sm uppercase text-brown/80">
              <span>{t("guardRegister.phoneNumber")} <span className="text-red-600">*</span></span>
              <Icon ok={formData.phone.length > 0 && phoneValid} />
            </div>
            <div className="flex gap-3">
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, "");
                  if (value.length <= 10) {
                    setFormData({ ...formData, phone: value });
                  }
                }}
                onBlur={handleBlur}
                required
                maxLength={10}
                pattern="\d{10}"
                className={`w-full px-4 py-3 rounded-xl border ${
                  (touched.phone || submitAttempted) && formData.phone.length !== 10
                    ? "border-red-500"
                    : "border-brown/50"
                }`}
              />
              {(touched.phone || submitAttempted) && formData.phone.length !== 10 && (
                <p className="text-red-500 text-sm mt-1">
                  {t("guardRegister.errors.phoneDigits")}
                </p>
              )}
            </div>
            {(submitAttempted && !phoneValid) && (
              <p className="text-red-600 text-sm mt-1">{t("guardRegister.errors.invalidPhone")}</p>
            )}
          </label>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 ${loading ? "opacity-80 cursor-not-allowed" : "hover:scale-105"} text-cream font-bold rounded-full bg-gradient-to-br from-[#B8860B] via-[#8B5A2B] to-[#3E2723] transition-all duration-200 flex items-center justify-center gap-3`}
          >
            {loading ? (
              <>
                <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
                </svg>
                {t("guardRegister.registering")}
              </>
            ) : (
              "Register"
            )}
          </button>
        </form>
      </main>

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