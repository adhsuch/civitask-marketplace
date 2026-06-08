import { useState, useEffect, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { MailCheck, Loader, XCircle } from "lucide-react";
import { motion } from "framer-motion";
import api from "../services/api";

function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  // status: "loading" | "success" | "error"
  const [status, setStatus] = useState("loading");
  const [message, setMessage] = useState("");
  const hasRun = useRef(false); // cegah double-call (React StrictMode)

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;

    if (!token) {
      setStatus("error");
      setMessage("Tautan tidak valid. Token verifikasi tidak ditemukan.");
      return;
    }

    api
      .post("/auth/verify-email", { token })
      .then((res) => {
        setStatus("success");
        setMessage(res.data?.message || "Email berhasil diverifikasi.");
      })
      .catch((error) => {
        setStatus("error");
        setMessage(
          error.response?.data?.message ||
            "Token verifikasi tidak valid atau sudah kedaluwarsa."
        );
      });
  }, [token]);

  return (
    <div className="auth-container">
      <div className="auth-pattern-bg"></div>

      <motion.div
        className="auth-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Link to="/">
          <img src="/civitask_logo.png" alt="CIVITASK Logo" className="auth-logo" />
        </Link>

        {status === "loading" && (
          <>
            <Loader size={48} className="spin" style={{ margin: "0 auto 16px", display: "block", color: "var(--color-primary, #4f46e5)" }} />
            <h1 className="auth-title">Memverifikasi...</h1>
            <p className="auth-subtitle">Mohon tunggu sebentar.</p>
          </>
        )}

        {status === "success" && (
          <>
            <MailCheck size={48} style={{ margin: "0 auto 16px", display: "block", color: "#15803d" }} />
            <h1 className="auth-title">Email Terverifikasi</h1>
            <div className="auth-success">{message}</div>
            <Link to="/login" className="btn btn-primary auth-submit" style={{ display: "block", textAlign: "center", textDecoration: "none" }}>
              Lanjut ke halaman Masuk
            </Link>
          </>
        )}

        {status === "error" && (
          <>
            <XCircle size={48} style={{ margin: "0 auto 16px", display: "block", color: "#b91c1c" }} />
            <h1 className="auth-title">Verifikasi Gagal</h1>
            <div className="auth-error">{message}</div>
            <div className="auth-footer">
              <Link to="/login" className="auth-link">
                Kembali ke halaman Masuk
              </Link>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}

export default VerifyEmail;
