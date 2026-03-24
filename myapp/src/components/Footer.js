// src/components/Footer.js
import React from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

export default function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="bg-gradient-to-r from-brown to-brown/90 text-cream mt-16 relative overflow-hidden">
      {/* Decorative shapes */}
      <div className="absolute -top-10 -left-10 w-32 h-32 bg-cream/10 rounded-full blur-3xl animate-pulse-slow"></div>
      <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-cream/10 rounded-full blur-3xl animate-pulse-slow"></div>

      <div className="max-w-7xl mx-auto px-6 py-12 grid md:grid-cols-3 gap-8 relative z-10">
        {/* Branding */}
        <div className="space-y-4">
          <h2 className="text-3xl font-extrabold tracking-wide">
            RAKSHAPEETH
          </h2>
          <p className="text-cream/80">{t("footer.tagline")}</p>
        </div>

        {/* Quick Links */}
        <div className="space-y-2">
          <h3 className="font-semibold text-lg">
            {t("footer.quickLinks")}
          </h3>
          <ul className="space-y-1">
            <li>
              <Link to="/" className="hover:text-yellow-300 transition-all duration-300">
                {t("footer.home")}
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:text-yellow-300 transition-all duration-300">
                {t("footer.about")}
              </Link>
            </li>
            <li>
              <Link to="/customer-care" className="hover:text-yellow-300 transition-all duration-300">
                {t("footer.customerCare")}
              </Link>
            </li>
            <li>
              <Link to="/contact-us" className="hover:text-yellow-300 transition-all duration-300">
                {t("footer.contactUs")}
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact */}
        <div className="space-y-2">
          <h3 className="font-semibold text-lg">{t("footer.connect")}</h3>

          <p>
            {t("footer.email")}: info@rakshapeeth.com
          </p>
          <p>
            {t("footer.phone")}: +91 12345 67890
          </p>

          <div className="flex space-x-4 mt-3">
            <span className="p-2 bg-cream/20 rounded-full hover:bg-cream/50 text-brown shadow-lg transition-all duration-300 hover:scale-110">
              🐦
            </span>
            <span className="p-2 bg-cream/20 rounded-full hover:bg-cream/50 text-brown shadow-lg transition-all duration-300 hover:scale-110">
              🔗
            </span>
            <span className="p-2 bg-cream/20 rounded-full hover:bg-cream/50 text-brown shadow-lg transition-all duration-300 hover:scale-110">
              📘
            </span>
          </div>
        </div>
      </div>

      <div className="border-t border-cream/40 mt-6 py-4 text-center text-cream/70 relative z-10">
        © {new Date().getFullYear()} RAKSHAPEETH. {t("footer.rights")}
      </div>
    </footer>
  );
}