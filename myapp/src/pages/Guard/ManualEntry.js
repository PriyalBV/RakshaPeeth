import React, { useState } from "react";
import Swal from "sweetalert2";
import axios from "axios";
import HeaderNavbar from "../../components/HeaderNavbar3";
import Sidebar2 from "../../components/Sidebar2";
import Footer from "../../components/Footer";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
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

export default function ManualEntryForm() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { t, i18n } = useTranslation();
  const isHindi = i18n.language === "hi";
  
  // Keyboard state
  const [showKeyboard, setShowKeyboard] = useState(false);
  const [activeInput, setActiveInput] = useState(null);
  
  const [formData, setFormData] = useState({
    name: "",
    phoneNo: "",
    vehicleNo: "",
    idProof: "",
    idProofNumber: "",
    reasonOfVisit: "",
    otherReason: ""
  });

  /* ---------------- VALIDATIONS ---------------- */
  const validatePhone = (phone) => /^[0-9]{10}$/.test(phone);
  const validateVehicleNo = (value) => /^[A-Z]{2}[0-9]{2}[A-Z]{1,2}[0-9]{4}$/.test(value.replace(/\s+/g, ""));
  const validateAadhaar = (value) => /^[0-9]{12}$/.test(value);
  const validatePAN = (value) => /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(value);
  const validateDL = (value) =>
    /^[A-Z]{2}[0-9]{2}[0-9]{4}[0-9]{7}$/.test(value.replace(/\s+/g, ""));
  const validatePhoneNo = (phone) => /^[0-9]{10}$/.test(phone);
  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  // Keyboard change handler
  const onKeyboardChange = (input) => {
    if (!activeInput) return;
    if (!isHindi) return;

    setFormData((prev) => ({
      ...prev,
      [activeInput]: input
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim())
      return Swal.fire("Missing Field", t("guardManualEntry.error.nameRequired"), "error");

    if (!validatePhone(formData.phoneNo))
      return Swal.fire("Invalid Phone", t("guardManualEntry.error.phoneInvalid"), "error");
    if (formData.vehicleNo && !validateVehicleNo(formData.vehicleNo))
      return Swal.fire("Invalid Vehicle No.", t("guardManualEntry.error.vehicleNoInvalid"), "error");
    if (formData.phoneNo && !validatePhoneNo(formData.phoneNo))
      return Swal.fire("Invalid Phone No.", t("guardManualEntry.error.phoneNoInvalid"), "error");
    if (!formData.idProof)
      return Swal.fire("Missing Field", t("guardManualEntry.error.idProofTypeRequired"), "error");

    if (!formData.idProofNumber.trim())
      return Swal.fire("Missing Field", t("guardManualEntry.error.idProofNumberRequired"), "error");

    if (formData.idProof === "Aadhaar" && !validateAadhaar(formData.idProofNumber))
      return Swal.fire("Invalid Aadhaar", t("guardManualEntry.error.aadhaarInvalid"), "error");

    if (formData.idProof === "PAN" && !validatePAN(formData.idProofNumber))
      return Swal.fire("Invalid PAN", t("guardManualEntry.error.panInvalid"), "error");

    if (formData.idProof === "DL" && !validateDL(formData.idProofNumber))
      return Swal.fire("Invalid DL", t("guardManualEntry.error.dlInvalid"), "error");

    if (!formData.reasonOfVisit)
      return Swal.fire("Missing Field", t("guardManualEntry.error.reasonOfVisitRequired"), "error");

    if (
      (formData.reasonOfVisit === "Other" ||
        formData.reasonOfVisit === "Alumni") &&
      !formData.otherReason.trim()
    )
      return Swal.fire("Missing Field", t("guardManualEntry.error.otherReasonRequired"), "error");

    const payload = {
      name: formData.name,
      phoneNo: formData.phoneNo,
      vehicleNo: formData.vehicleNo || null,
      idProof: formData.idProof,
      idProofNumber: formData.idProofNumber,
      reasonOfVisit: formData.reasonOfVisit,
      otherReason:
        formData.reasonOfVisit === "Other" ||
        formData.reasonOfVisit === "Alumni"
          ? formData.otherReason
          : ""
    };

    try {
      const token = localStorage.getItem("guardToken");

      await axios.post(
        "http://localhost:5000/api/manual-entry",
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      Swal.fire({
        icon: "success",
        title: "Entry Recorded",
        text: "Manual visitor entry saved successfully.",
        timer: 2000,
        showConfirmButton: false
      });

      setFormData({
        name: "",
        phoneNo: "",
        vehicleNo: "",
        idProof: "",
        idProofNumber: "",
        reasonOfVisit: "",
        otherReason: ""
      });

    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Failed to save manual entry.", "error");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f4efe9] to-[#ece1d6]">
      <HeaderNavbar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      <div className="flex">
        <Sidebar2 sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <main className="flex-1 flex justify-center p-10">
          <form
            onSubmit={handleSubmit}
            className="
              w-full max-w-5xl
              bg-white
              rounded-[2.5rem]
              shadow-[0_35px_90px_rgba(0,0,0,0.15)]
              p-14
              space-y-14
              border border-gray-200
            "
          >
            {/* HEADER */}
            <div className="text-center space-y-3">
              <h2 className="text-4xl font-extrabold text-[#5C3A21]">
                {t("guardManualEntry.title")}
              </h2>
              <p className="text-gray-600 text-lg">
                {t("guardManualEntry.description")}
              </p>
              <div className="h-1 w-28 mx-auto bg-[#8B5E3C]/50 rounded-full" />
            </div>

            {/* VISITOR DETAILS */}
            <section className="bg-[#faf7f4] p-8 rounded-2xl border space-y-6">
              <h3 className="text-xl font-bold text-[#5C3A21]">👤 {t("guardManualEntry.visitorDetails")}</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Name field with keyboard button */}
                <div className="relative">
                  <input
                    name="name"
                    placeholder={t("guardManualEntry.visitorName")}
                    value={formData.name}
                    onChange={handleChange}
                    onFocus={() => setActiveInput("name")}
                    className="input-modern w-full pr-32"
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

                <input
                  name="phoneNo"
                  placeholder={t("guardManualEntry.phoneNo")}
                  value={formData.phoneNo}
                  onChange={handleChange}
                  className="input-modern"
                />
              </div>
            </section>

            {/* VEHICLE */}
            <section className="bg-[#faf7f4] p-8 rounded-2xl border space-y-4">
              <h3 className="text-xl font-bold text-[#5C3A21]">🚗 {t("guardManualEntry.vehicle")}</h3>

              <div className="relative">
                <input
                  name="vehicleNo"
                  placeholder={t("guardManualEntry.placeholder.vehicleNo")}
                  value={formData.vehicleNo}
                  onChange={handleChange}
                  onFocus={() => setActiveInput("vehicleNo")}
                  className="input-modern w-full pr-32"
                />
                {isHindi && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveInput("vehicleNo");
                      setShowKeyboard(true);
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold rounded-lg shadow"
                  >
                    हिंदी कीबोर्ड खोलें
                  </button>
                )}
              </div>
            </section>

            {/* ID VERIFICATION */}
            <section className="bg-[#faf7f4] p-8 rounded-2xl border space-y-6">
              <h3 className="text-xl font-bold text-[#5C3A21]">🪪 {t("guardManualEntry.idVerification")}</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <select
                  name="idProof"
                  value={formData.idProof}
                  onChange={handleChange}
                  className="input-modern"
                >
                  <option value="">{t("guardManualEntry.placeholder.idProof")}</option>
                  <option value="Aadhaar">{t("guardManualEntry.idProof.aadhaar")}</option>
                  <option value="PAN">{t("guardManualEntry.idProof.pan")}</option>
                  <option value="DL">{t("guardManualEntry.idProof.dl")}</option>
                </select>

                <div className="relative">
                  <input
                    name="idProofNumber"
                    placeholder={t("guardManualEntry.placeholder.idProofNumber")}
                    value={formData.idProofNumber}
                    onChange={handleChange}
                    onFocus={() => setActiveInput("idProofNumber")}
                    className="input-modern w-full pr-32"
                  />
                  {isHindi && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveInput("idProofNumber");
                        setShowKeyboard(true);
                      }}
                      className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold rounded-lg shadow"
                    >
                      हिंदी कीबोर्ड खोलें
                    </button>
                  )}
                </div>
              </div>
            </section>

            {/* VISIT REASON */}
            <section className="bg-[#faf7f4] p-8 rounded-2xl border space-y-6">
              <h3 className="text-xl font-bold text-[#5C3A21]">📋 {t("guardManualEntry.visitReason1")}</h3>

              <select
                name="reasonOfVisit"
                value={formData.reasonOfVisit}
                onChange={handleChange}
                className="input-modern"
              >
                <option value="">Select Reason *</option>
                <option value="Delivery">{t("guardManualEntry.visitReason.delivery")}</option>
                <option value="Maintenance">{t("guardManualEntry.visitReason.maintenance")}</option>
                <option value="Official Work">{t("guardManualEntry.visitReason.officialWork")}</option>
                <option value="Parent / Guardian">{t("guardManualEntry.visitReason.parentGuardian")}</option>
                <option value="Alumni">{t("guardManualEntry.visitReason.alumni")}</option>
                <option value="Other">{t("guardManualEntry.visitReason.other")}</option>
              </select>

              {(formData.reasonOfVisit === "Other" ||
                formData.reasonOfVisit === "Alumni") && (
                <div className="relative">
                  <input
                    name="otherReason"
                    placeholder={t("guardManualEntry.otherReason")}
                    value={formData.otherReason}
                    onChange={handleChange}
                    onFocus={() => setActiveInput("otherReason")}
                    className="input-modern w-full pr-32"
                  />
                  {isHindi && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveInput("otherReason");
                        setShowKeyboard(true);
                      }}
                      className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold rounded-lg shadow"
                    >
                      हिंदी कीबोर्ड खोलें
                    </button>
                  )}
                </div>
              )}
            </section>

            {/* SUBMIT */}
            <button
              type="submit"
              className="
                w-full py-6
                rounded-full
                text-xl font-extrabold
                text-white
                bg-gradient-to-r from-[#8B5E3C] to-[#6B4226]
                shadow-[0_25px_60px_rgba(139,94,60,0.45)]
                hover:scale-[1.03]
                transition-all
              "
            >
              {t("guardManualEntry.submit")}
            </button>
          </form>
        </main>
      </div>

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