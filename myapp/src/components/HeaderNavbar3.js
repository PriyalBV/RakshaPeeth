// Updated HeaderNavbar component 
import React, { useState, useRef, useEffect } from "react";
import Logo from "../assets/logo.png";
import { Link, useNavigate } from "react-router-dom";
import Avatar from "./Avatar";
import { useTranslation } from "react-i18next";

export default function HeaderNavbar({ sidebarOpen, setSidebarOpen, adminName }) {
  const { t, i18n } = useTranslation();
  const language = i18n.language;
  
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [showAvatarModal, setShowAvatarModal] = useState(false); 
  const [avatarTrigger, setAvatarTrigger] = useState(0); 

  const [avatarUpdateFlag, setAvatarUpdateFlag] = useState(0);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  const userPhoto = localStorage.getItem("userPhoto");

  // Close dropdown if clicked outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  
  useEffect(() => {
    function refreshAvatar() {
      setAvatarTrigger(prev => prev + 1);
    }

    window.addEventListener("avatarChanged", refreshAvatar);
    window.addEventListener("storage", refreshAvatar);

    return () => {
      window.removeEventListener("avatarChanged", refreshAvatar);
      window.removeEventListener("storage", refreshAvatar);
    };
  }, []);

  // 🔥 Listen for avatar changes from avatar.html
  useEffect(() => {
    function refreshAvatar() {
      setAvatarUpdateFlag((prev) => prev + 1);
    }

    window.addEventListener("avatarChanged", refreshAvatar);
    window.addEventListener("storage", refreshAvatar);

    return () => {
      window.removeEventListener("avatarChanged", refreshAvatar);
      window.removeEventListener("storage", refreshAvatar);
    };
  }, []);

  const handleLogout = async () => {
    try {
      const role = localStorage.getItem("role");

      if (role === "guard") {
        const guardId = localStorage.getItem("guardId");

        if (guardId) {
          await fetch("http://localhost:5000/api/guard/logout", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ guardId }),
          });
        }

        localStorage.removeItem("guardToken");
        localStorage.removeItem("guardId");
        localStorage.removeItem("role");
      }
      else if (role === "admin") {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("role");
      }
      else if (role === "parent") {
        localStorage.removeItem("parentToken");
        localStorage.removeItem("role");
      }

      navigate("/login");
    } catch (err) {
      console.error("Logout error:", err);
      navigate("/login");
    }
  };

  return (
    <div className="font-sans bg-gradient-to-b from-cream to-cream/90">
      <header className="relative bg-brown bg-opacity-90">
        <div className="max-w-7xl mx-auto flex items-center px-6 py-4 md:py-3 space-x-32">
          <img
            src={Logo}
            alt="Logo"
            className="h-28 w-28 md:h-36 md:w-36 rounded-full border-4 border-cream shadow-lg"
          />
          <h1 className="text-6xl md:text-8xl font-extrabold text-cream tracking-widest">
            RAKSHAPEETH
          </h1>
        </div>
      </header>

      <nav className="sticky top-0 w-full bg-brown text-white flex justify-between items-center px-6 py-3 shadow-lg z-50">
        {/* Left section - Hamburger and nav links */}
        <div className="flex items-center space-x-6">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="flex flex-col justify-center items-center w-10 h-10 space-y-1 rounded-md bg-cream text-brown p-2 hover:scale-110 transition"
          >
            <span className="block w-6 h-0.5 bg-brown"></span>
            <span className="block w-6 h-0.5 bg-brown"></span>
            <span className="block w-6 h-0.5 bg-brown"></span>
          </button>

          <div className="hidden md:flex space-x-8">
            <Link to="/guard/dashboard" className="font-semibold hover:text-cream-200">
              {t("nav.home")}
            </Link>
            <Link to="/customer-care-guard" className="font-semibold hover:text-cream-200">
              {t("nav.customerCare")}
            </Link>
            <Link to="/ContactUs-guard" className="font-semibold hover:text-cream-200">
              {t("nav.contactUs")}
            </Link>
          </div>
        </div>

        {/* Right section - Language toggle and avatar */}
        <div className="flex items-center space-x-4">
          {/* Modern Language Toggle */}
          <button
            onClick={() => i18n.changeLanguage(language.startsWith("hi") ? "en" : "hi")}
            className="
              relative flex items-center
              w-44 h-11
              bg-gradient-to-r from-cream to-cream/80
              rounded-full
              shadow-inner
              border border-cream/60
              overflow-hidden
              transition-all duration-300
              hover:shadow-lg
              flex-shrink-0
            "
          >
            {/* Sliding Glass Knob */}
            <span
              className={`
                absolute top-1 left-1
                h-9 w-20
                rounded-full
                bg-brown
                shadow-md
                transition-all duration-300 ease-out
                flex items-center justify-center
                text-white text-sm font-semibold
                ${
                  language.startsWith("hi")
                    ? "translate-x-[92px]"
                    : "translate-x-0"
                }
              `}
            >
              {language.startsWith("hi") ? "हिन्दी" : "English"}
            </span>

            {/* Background Labels */}
            <span className="w-full flex justify-between px-4 text-sm font-semibold pointer-events-none">
              <span
                className={`transition-colors duration-300 ${
                  !language.startsWith("hi")
                    ? "text-brown"
                    : "text-brown/40"
                }`}
              >
                English
              </span>
              <span
                className={`transition-colors duration-300 ${
                  language.startsWith("hi")
                    ? "text-brown"
                    : "text-brown/40"
                }`}
              >
                हिन्दी
              </span>
            </span>
          </button>

          {/* Avatar + Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <Avatar
              photoURL={localStorage.getItem("avatar") || userPhoto}
              name={adminName}
              onClick={() => setDropdownOpen(!dropdownOpen)}
            />

            {dropdownOpen && (
              <div className="absolute right-0 mt-3 bg-white text-black rounded-2xl shadow-2xl w-52 p-3 z-50">
                <div className="text-center font-semibold border-b pb-2">
                  {adminName || "User"}
                </div>
                <button
                  onClick={() => setShowAvatarModal(true)}
                  className="block w-full text-left px-4 py-2 hover:bg-gray-100 rounded-lg mt-2"
                >
                  Choose Avatar 🎨
                </button>

                <button
                  onClick={() => navigate("/guard/settings")}
                  className="block w-full text-left px-4 py-2 hover:bg-gray-100 rounded-lg mt-2"
                >
                  Settings ⚙️
                </button>

                <button
                  onClick={handleLogout}
                  className="block w-full text-left px-4 py-2 text-red-600 hover:bg-red-100 rounded-lg"
                >
                  Logout 🚪
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>
      
      {showAvatarModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-[999]">
          <div className="bg-white p-6 rounded-2xl shadow-2xl w-[90%] max-w-lg">
            <h2 className="text-xl font-bold mb-4 text-center text-brown">
              Select Your Avatar
            </h2>

            <div className="grid grid-cols-3 gap-4 max-h-80 overflow-y-auto">
              {[
                "https://raw.githubusercontent.com/Ashwinvalento/cartoon-avatar/master/lib/images/male/1.png",
                "https://raw.githubusercontent.com/Ashwinvalento/cartoon-avatar/master/lib/images/male/2.png",
                "https://raw.githubusercontent.com/Ashwinvalento/cartoon-avatar/master/lib/images/male/3.png",
                "https://raw.githubusercontent.com/Ashwinvalento/cartoon-avatar/master/lib/images/male/4.png",
                "https://raw.githubusercontent.com/Ashwinvalento/cartoon-avatar/master/lib/images/male/5.png",
                "https://raw.githubusercontent.com/Ashwinvalento/cartoon-avatar/master/lib/images/male/6.png",
                "https://raw.githubusercontent.com/Ashwinvalento/cartoon-avatar/master/lib/images/female/1.png",
                "https://raw.githubusercontent.com/Ashwinvalento/cartoon-avatar/master/lib/images/female/2.png",
                "https://raw.githubusercontent.com/Ashwinvalento/cartoon-avatar/master/lib/images/female/3.png",
                "https://raw.githubusercontent.com/Ashwinvalento/cartoon-avatar/master/lib/images/female/4.png"
              ].map((url, index) => (
                <img
                  key={index}
                  src={url}
                  onClick={() => {
                    localStorage.setItem("avatar", url);
                    window.dispatchEvent(new Event("avatarChanged"));
                    setShowAvatarModal(false);
                  }}
                  className="w-24 h-24 rounded-xl object-cover cursor-pointer hover:scale-110 hover:ring-4 hover:ring-brown transition"
                />
              ))}
            </div>

            <button
              onClick={() => setShowAvatarModal(false)}
              className="mt-5 w-full py-2 bg-brown text-white rounded-xl hover:bg-opacity-90"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}