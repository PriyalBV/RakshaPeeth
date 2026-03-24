// AGSS-BV/myapp/src/pages/Guard/FaceConsent.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import HeaderNavbar from "../../components/HeaderNavbar3";
import Sidebar2 from "../../components/Sidebar2";
import Footer from "../../components/Footer";
import { useTranslation } from "react-i18next"; // 👈 Add this import

export default function FaceConsent() {
  const { t } = useTranslation(); // 👈 Add this hook
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [consent, setConsent] = useState(false);
  const [studentId, setStudentId] = useState("");
  const navigate = useNavigate();
  
  useEffect(() => {
    const id = localStorage.getItem("student_id");
    if (!id) {
      Swal.fire({
        icon: "error",
        title: t("faceConsent.error.sessionExpired"),
        text: t("faceConsent.error.sessionMessage"),
        confirmButtonColor: "#7c4a2d",
      });
    } else {
      setStudentId(id);
    }
  }, [t]);

  const handleSubmit = async () => {
    if (!consent) {
      Swal.fire({
        icon: "warning",
        title: t("faceConsent.error.consentRequired"),
        text: t("faceConsent.error.consentMessage"),
        confirmButtonColor: "#7c4a2d",
      });
      return;
    }

    try {
      const res = await axios.post(
        "http://localhost:4000/api/face-enroll/init",
        {
          student_id: studentId,
          consent: true,
        }
      );

      Swal.fire({
        icon: "success",
        title: t("faceConsent.success.title"),
        text: t("faceConsent.success.message"),
        confirmButtonColor: "#7c4a2d",
      }).then((result) => {
        if (result.isConfirmed) {
          navigate("/guard/face-enrollment");
        }
      });

      console.log("NEXT STEP:", res.data.nextStep);
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: t("faceConsent.error.failed"),
        text: err.response?.data?.message || t("faceConsent.error.failedMessage"),
        confirmButtonColor: "#7c4a2d",
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#f8f5f1] to-[#f3eae3] flex flex-col">
      <HeaderNavbar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      <div className="flex flex-1">
        <Sidebar2 sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <main className="flex-1 p-8 md:p-12 flex items-center justify-center">
          <div className="bg-white shadow-xl rounded-xl p-10 max-w-xl w-full">
            <h1 className="text-2xl font-bold text-brown-800 mb-4 text-center">
              {t("faceConsent.title")}
            </h1>

            <p className="text-gray-600 mb-6 text-center">
              {t("faceConsent.studentId")}:{" "}
              <span className="font-semibold text-brown-700">
                {studentId}
              </span>
            </p>

            <div className="border rounded-md p-5 bg-[#f9f6f2] mb-6">
              <p className="text-gray-700 text-sm leading-relaxed">
                {t("faceConsent.consentText")}
                <br />
                <br />
                {t("faceConsent.consentText2")}
              </p>
            </div>

            <div className="flex items-center mb-6">
              <input
                type="checkbox"
                id="consent"
                className="mr-3 h-4 w-4"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
              />
              <label htmlFor="consent" className="text-gray-700">
                {t("faceConsent.agreeLabel")}
              </label>
            </div>

            <div className="text-center">
              <button
                onClick={handleSubmit}
                className="px-12 py-3 bg-[#7c4a2d] text-white rounded-md hover:bg-[#5f3a22] transition font-semibold"
              >
                {t("faceConsent.button")}
              </button>
            </div>
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
}