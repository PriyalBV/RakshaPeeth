import React, { useState } from "react";
import Logo from "../assets/logo.png";

import HeaderNavbar from "../components/HeaderNavbar3";
import Sidebar from "../components/Sidebar2";
import Footer from "../components/Footer";
import { useTranslation } from "react-i18next";

export default function CustomerCarePage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [openIndex, setOpenIndex] = useState(null);
  const { t } = useTranslation();

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const faqs = [
  {
    question: t("customerCare.faq1.question"),
    answer: t("customerCare.faq1.answer")
  },
  {
    question: t("customerCare.faq2.question"),
    answer: t("customerCare.faq2.answer")
  },
  {
    question: t("customerCare.faq3.question"),
    answer: t("customerCare.faq3.answer")
  },
  {
    question: t("customerCare.faq4.question"),
    answer: t("customerCare.faq4.answer")
  },
  {
    question: t("customerCare.faq5.question"),
    answer: t("customerCare.faq5.answer")
  },
  {
    question: t("customerCare.faq6.question"),
    answer: t("customerCare.faq6.answer")
  },
  {
    question: t("customerCare.faq7.question"),
    answer: t("customerCare.faq7.answer")
  },
  {
    question: t("customerCare.faq8.question"),
    answer: t("customerCare.faq8.answer")
  }
];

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

      {/* Hero Section */}
      <header className="bg-brown text-cream text-center py-16 shadow-lg">
        <h1 className="text-5xl font-extrabold mb-2 tracking-wide">
          {t("customerCare.title")}
        </h1>

        <p className="text-lg max-w-2xl mx-auto text-cream/80">
          {t("customerCare.subtitle")}
        </p>
      </header>

      {/* FAQ Section */}
      <main className="max-w-4xl mx-auto px-6 py-16">
        <div className="space-y-6">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300"
            >
              <button
                onClick={() => toggleFAQ(index)}
                className="w-full text-left px-6 py-4 flex justify-between items-center font-semibold text-brown text-lg focus:outline-none"
              >
                {faq.question}
                <span
                  className={`text-xl transform transition-transform duration-300 ${
                    openIndex === index ? "rotate-180" : ""
                  }`}
                >
                  ▼
                </span>
              </button>
              {openIndex === index && (
                <div className="px-6 pb-4 text-brown/80 border-t border-brown/20">
                  {faq.answer}
                </div>
              )}
            </div>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}