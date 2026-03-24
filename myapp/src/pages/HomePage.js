import React, { useState, useEffect } from "react";
import gateImg from "../assets/gate.png";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";

import HeaderNavbar from "../components/HeaderNavbar";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { useTranslation } from "react-i18next";

import SecureEntryVideo from "../assets/Secure_Entry_Demo.mp4";
import NotifyVideo from "../assets/Notify.mp4"; 
import VehicleVideo from "../assets/veh.mp4";

export default function HomePage() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { t } = useTranslation();
  // Detect clicks outside the sidebar to close it
  useEffect(() => {
    function handleClickOutside(event) {
      const sidebar = document.getElementById("sidebar");
      if (sidebarOpen && sidebar && !sidebar.contains(event.target)) {
        setSidebarOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [sidebarOpen]);

  return (
    <div className="font-sans bg-gradient-to-b from-cream to-cream/90 relative">
      {/* Header + Navbar */}
      <HeaderNavbar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      {/* Sidebar */}
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} id="sidebar" />

      {/* Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 backdrop-blur-sm transition-opacity"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}

      {/* Main Content */}
<main className="p-10 md:p-20 text-brown">
  <div className="flex flex-col md:flex-row items-center gap-10">

    {/* Gate Image */}
    <div
      className="w-full md:w-1/2 h-[500px] bg-cover bg-center rounded-3xl shadow-xl"
      style={{ backgroundImage: `url(${gateImg})` }}
    ></div>

    {/* Welcome Card */}
    <div className="w-full md:w-1/2 bg-cream rounded-3xl shadow-2xl p-10 text-center space-y-6 transform hover:scale-105 transition-transform duration-500">
      <h1 className="text-5xl md:text-6xl font-extrabold">
        {t("home.welcomeTitle")}
      </h1>

      <p className="text-xl md:text-2xl">
        {t("home.welcomeSubtitle")}
      </p>

      <Link to="/login">
        <button className="px-8 py-4 bg-gradient-to-r from-brown to-brown/80 text-cream rounded-full font-semibold hover:scale-105 hover:shadow-xl transition-all duration-500">
          {t("home.getStarted")}
        </button>
      </Link>
    </div>

  </div>


        {/* Features / Info Cards */}
        <div className="mt-16 grid md:grid-cols-3 gap-10">
          {[
              {
                title: t("home.features.secureEntry.title"),
                desc: t("home.features.secureEntry.desc"),
                icon: "🔒",
                link: "/secure-entry",
                video: SecureEntryVideo
              },
              {
                title: t("home.features.smartNotifications.title"),
                desc: t("home.features.smartNotifications.desc"),
                icon: "📲",
                link: "/notify",
                video: NotifyVideo
              },
              {
                title: t("home.features.vehicleManagement.title"),
                desc: t("home.features.vehicleManagement.desc"),
                icon: "🚗",
                link: "/vehicle",
                video: VehicleVideo
              }
            ].map((feature, idx) =>  (
            <div
              key={idx}
              onClick={() => feature.link && navigate(feature.link)}
              className="cursor-pointer bg-white rounded-2xl shadow-xl p-8 hover:shadow-2xl hover:-translate-y-2 transform transition-all duration-500 text-center"
            >
              <div className="text-5xl mb-4">{feature.icon}</div>
              <h2 className="text-2xl font-bold mb-2">{feature.title}</h2>
              <p>{feature.desc}</p>
            </div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
