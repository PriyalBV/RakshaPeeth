// src/pages/LoginPage.js
import React, { useState, useRef, useEffect } from "react";
import HeaderNavbar from "../components/HeaderNavbar";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, Link } from "react-router-dom";
import Swal from "sweetalert2";
import { useTranslation } from "react-i18next"; // for translations
import i18n from "../i18n";

export default function LoginPage() {
  const { t } = useTranslation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [role, setRole] = useState("admin");
  const [registerOpen, setRegisterOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const registerRef = useRef(null);
  const moreRef = useRef(null);
  const navigate = useNavigate();
  const [lang, setLang] = useState(i18n.language || "en");

//   const toggleLanguage = () => {
//   const newLang = lang === "en" ? "hi" : "en";
//   i18n.changeLanguage(newLang);
//   localStorage.setItem("lang", newLang);
//   setLang(newLang);
// };
  // Forgot-password modal state & flow
  const [fpOpen, setFpOpen] = useState(false);
  const [fpStep, setFpStep] = useState(1); // 1: enter, 2: verify OTP, 3: reset pw, 4: success
  const [identifier, setIdentifier] = useState(""); // email or id input
  const [detectedRole, setDetectedRole] = useState(null);
  const [generatedOtp, setGeneratedOtp] = useState(null);
  const [otpInput, setOtpInput] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [fpMessage, setFpMessage] = useState("");
const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const formVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.45 },
    },
    exit: {
      opacity: 0,
      y: -20,
      transition: { duration: 0.25 },
    },
  };

  // Role detection heuristic
  const detectRoleFromIdentifier = (id) => {
    const val = (id || "").toString().trim().toLowerCase();
    if (!val) return null;
    if (val.includes("@")) return "parent";
    if (val.startsWith("admin") || val.includes("admin")) return "admin";
    if (val.startsWith("guard") || val.includes("guard") || val.startsWith("grd"))
      return "guard";
    if (/^[0-9]+$/.test(val) || /\d/.test(val)) return "guard";
    return "parent";
  };

  useEffect(() => {
    if (resendTimer > 0) {
      const t = setTimeout(() => setResendTimer((s) => s - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [resendTimer]);

  // Simulated OTP sending
  const sendOtp = async () => {
    setFpMessage("");
    const val = identifier.trim();
    if (!val) {
      setFpMessage(t("login.enterEmailForOtp"));
      return;
    }

    const roleDetected = detectRoleFromIdentifier(val);
    setDetectedRole(roleDetected);
    setLoading(true);
    await new Promise((r) => setTimeout(r, 700));

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(otp);
    setOtpSent(true);
    setResendTimer(60);
    setFpStep(2);
    setFpMessage(
      "OTP sent to registered Email & Phone (if available). Use the code received to verify."
    );

    console.log(`[DEV] OTP for ${val} (${roleDetected}):`, otp);
    setLoading(false);
  };

  const verifyOtp = async () => {
    setFpMessage("");
    if (!otpInput.trim()) {
      setFpMessage("Enter the OTP you received.");
      return;
    }

    setLoading(true);
    await new Promise((r) => setTimeout(r, 500));

    if (otpInput.trim() === generatedOtp) {
      setFpStep(3);
      setFpMessage("OTP verified — set your new password.");
      setOtpInput("");
    } else {
      setFpMessage("Invalid OTP. Please check and try again.");
    }
    setLoading(false);
  };

  const resendOtp = async () => {
    if (resendTimer > 0) return;
    setFpMessage("");
    setLoading(true);
    await new Promise((r) => setTimeout(r, 700));

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(otp);
    setOtpSent(true);
    setResendTimer(60);
    setFpMessage("A new OTP was sent.");
    console.log(`[DEV] Resent OTP for ${identifier}:`, otp);
    setLoading(false);
  };

  const resetPassword = async () => {
    setFpMessage("");
    if (!newPassword || !confirmPassword) {
      setFpMessage("Please fill both password fields.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setFpMessage("Passwords do not match.");
      return;
    }
    if (newPassword.length < 6) {
      setFpMessage("Password should be at least 6 characters.");
      return;
    }

    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));

    setFpStep(4);
    setFpMessage("Password updated successfully!");
    setLoading(false);

    setTimeout(() => {
      setFpOpen(false);
      setFpStep(1);
      setIdentifier("");
      setDetectedRole(null);
      setGeneratedOtp(null);
      setOtpInput("");
      setNewPassword("");
      setConfirmPassword("");
      setFpMessage("");
    }, 900);
  };

 const handleLogin = async () => {
  if (role === "admin") {
    if (!email || !password) {
Swal.fire({ icon: 'warning', title: t("missingFields"),text: t("fillAllFields"), });
return;
}
if (role === "admin") {
try {
const res = await fetch("http://localhost:5000/api/admin/login", {
method: "POST",
headers: { "Content-Type": "application/json" },
body: JSON.stringify({ email, password })
});
const data = await res.json();
// if (res.ok) {
// Swal.fire({ icon: 'success', title: 'Login Successful' }).then(() => {
// localStorage.setItem("adminToken", data.token);

// localStorage.getItem("adminToken");

// navigate("/admin/dashboard");
// });
// } 
if (res.ok)
  {
    localStorage.setItem("adminToken", data.token);
    localStorage.setItem("role", "admin");
Swal.fire({
  icon: 'success',
  title: 'Login Successful',
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 1200,
  timerProgressBar: true
});
navigate("/admin/dashboard");
}
else {
Swal.fire({ icon: 'error', title: 'Invalid Credentials', text: data.message || 'Login failed' });
}
} catch (err) {
console.error("SERVER ERROR:", err);
Swal.fire({ icon: 'error', title: 'Server Error', text: 'Please try again later' });
}
}
  } else if (role === "guard") {

     if (!email) {
      Swal.fire({
        icon: "warning",
        title: "Missing Field",
        text: "Please enter Guard ID",
      });
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/api/guard/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guardId: email,password}),
      });

      const data = await res.json();

      if (res.ok) {
        Swal.fire({
          icon: "success",
          title: "Login Recorded",
        }).then(() => {
          localStorage.setItem("guardToken", data.token);
          localStorage.setItem("role", "guard");
          localStorage.setItem("guardId", email); // email = guardId
          navigate("/guard/dashboard");
        });
      } else {
        Swal.fire({
          icon: "error",
          title: "Login Failed",
          text: data.msg,
        });
      }
    }
  catch (err) {
      console.error("SERVER ERROR:", err);
      Swal.fire({
        icon: "error",
        title: "Server Error",
        text: "Try again later",
      });
  }
}
else if(role === "parent") {
    try {
      const res = await fetch("http://localhost:5000/api/parents/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
  email: email.trim(),
  password: password.trim()
})
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.setItem("parentToken", data.token);
          localStorage.setItem("role", "parent");
        Swal.fire({ icon: "success", title: "Login Successful" }).then(() => {
          
          navigate("/parent/dashboard");
        });
      } else {
        Swal.fire({
          icon: "error",
          title: "Invalid Credentials",
          text: data.msg || "Login failed",
        });
      }
    } catch (err) {
      console.error("SERVER ERROR:", err);
      Swal.fire({
        icon: "error",
        title: "Server Error",
        text: "Please try again later",
      });
    }

  }
};


  return (
  <div className="font-sans bg-gradient-to-b from-cream to-cream/90 min-h-screen text-brown">
    {/* Header */}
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

    {/* Sidebar */}
    <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

    {/* Overlay */}
    {sidebarOpen && (
      <div
        className="fixed inset-0 bg-black/30 z-30"
        onClick={() => setSidebarOpen(false)}
      />
    )}

    {/* Main */}
    <main className="flex flex-col items-center pt-24 px-6 pb-20">
      <h1 className="text-4xl md:text-5xl font-extrabold text-brown mb-8">
        {t("login.title")}
      </h1>

      <motion.div
        className="bg-white rounded-3xl shadow-2xl p-10 w-full max-w-4xl transition-all"
        initial={{ scale: 0.98, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.45 }}
      >
        {/* Role Tabs */}
        <div className="flex justify-between mb-6">
          {["admin", "guard", "parent"].map((r) => (
            <button
              key={r}
              onClick={() => setRole(r)}
              className={`px-6 py-3 rounded-xl font-semibold transition-all w-full mx-2 ${
                role === r
                  ? "bg-[#7B4B2A] text-cream shadow-lg scale-105"
                  : "bg-cream text-[#7B4B2A] hover:shadow-md"
              }`}
            >
              {t(`login.${r}`)}
            </button>
          ))}
        </div>
 
        {/* Login Form */}
        <AnimatePresence mode="wait">
          <motion.div
            key={role}
            variants={formVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <div className="mt-4 space-y-4">
              {role !== "parent" ? (
                <>
                  <input
                    type="text"
                    placeholder={
                      role === "admin"
                        ? t("login.adminId")
                        : t("login.guardId")
                    }
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full p-4 text-lg border border-[#7B4B2A]/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7B4B2A]"
                  />

                  <input
                    type="password"
                    placeholder={t("login.password")}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full p-4 text-lg border border-[#7B4B2A]/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7B4B2A]"
                  />
                </>
              ) : (
                <>
                  <input
                    type="email"
                    placeholder={t("login.email")}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full p-4 text-lg border border-[#7B4B2A]/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7B4B2A]"
                  />

                  <input
                    type="password"
                    placeholder={t("login.password")}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full p-4 text-lg border border-[#7B4B2A]/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7B4B2A]"
                  />
                </>
              )}

              <button
                onClick={handleLogin}
                className="w-full py-4 rounded-full bg-[#7B4B2A] text-cream font-bold text-lg hover:shadow-xl transition-all"
              >
                {t("login.loginBtn")}
              </button>

              {/* Links */}
              <div className="flex items-center justify-between mt-3">
                <button
                  onClick={() => {
                    setFpOpen(true);
                    setFpStep(1);
                    setFpMessage("");
                    setIdentifier("");
                    setDetectedRole(null);
                  }}
                  className="text-sm text-[#7B4B2A] hover:underline"
                >
                  {t("login.forgotPassword")}
                </button>

                {role !== "admin" ? (
                  <div className="text-sm">
                    {t("login.notRegistered")}{" "}
                    <Link
                      to={
                        role === "parent"
                          ? "/parent-registration"
                          : "/guard-registration"
                      }
                      className="text-[#7B4B2A] font-semibold hover:underline"
                    >
                      {t("login.registerAs")}{" "}
                      {role === "parent"
                        ? t("login.parent")
                        : t("login.guard")}
                    </Link>
                  </div>
                ) : (
                  <div className="text-sm text-brown/50">
                    {t("login.adminRegNA")}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </main>
    
    {/* Forgot Password Modal */}
<AnimatePresence>
  {fpOpen && (
    <motion.div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="relative bg-white rounded-2xl p-8 w-[90%] max-w-md shadow-2xl"
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0.9 }}
      >
        {/* STEP 1 — Enter Email */}
        {fpStep === 1 && (
          <>
            <h2 className="text-xl font-bold mb-4">
              {t("login.forgotPassword")}
            </h2>

            <input
              type="text"
              placeholder={t("login.enterEmailForOtp")}
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="w-full p-3 border rounded-lg mb-4"
            />

            <button
              onClick={sendOtp}
              className="w-full bg-[#7B4B2A] text-white py-3 rounded-lg"
            >
              {t("forgot.sendOtp")}
            </button>
          </>
        )}

        {/* STEP 2 — Verify OTP */}
        {fpStep === 2 && (
          <>
            <h2 className="text-xl font-bold mb-4">
              {t("forgot.verifyOtp")}
            </h2>

            <input
              type="text"
              placeholder="Enter OTP"
              value={otpInput}
              onChange={(e) => setOtpInput(e.target.value)}
              className="w-full p-3 border rounded-lg mb-4"
            />

            <button
              onClick={verifyOtp}
              className="w-full bg-[#7B4B2A] text-white py-3 rounded-lg"
            >
              {t("forgot.verify")}
            </button>
          </>
        )}

        {/* STEP 3 — Reset Password */}
        {fpStep === 3 && (
          <>
            <h2 className="text-xl font-bold mb-4">
              {t("forgot.resetPassword")}
            </h2>

            <input
              type="password"
              placeholder={t("forgot.newPassword")}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full p-3 border rounded-lg mb-3"
            />

            <input
              type="password"
              placeholder={t("forgot.confirmPassword")}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full p-3 border rounded-lg mb-4"
            />

            <button
              onClick={resetPassword}
              className="w-full bg-[#7B4B2A] text-white py-3 rounded-lg"
            >
              {t("forgot.updatePassword")}
            </button>
          </>
        )}

        {/* Message */}
        {fpMessage && (
          <p className="text-sm text-center mt-4 text-red-600">
            {fpMessage}
          </p>
        )}

        {/* Close button */}
        <button
          onClick={() => setFpOpen(false)}
          className="absolute top-3 right-4 text-xl"
        >
          ✕
        </button>
      </motion.div>
    </motion.div>
  )}
</AnimatePresence>


    <Footer />
  </div>
);
}