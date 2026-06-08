import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { Mail } from "lucide-react";
import { motion } from "framer-motion";
import api from "../services/api";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const authRef = useRef(null);

  const handleMouseMove = (e) => {
    if (!authRef.current) return;
    const rect = authRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    authRef.current.style.setProperty("--mouse-x", `${x}px`);
    authRef.current.style.setProperty("--mouse-y", `${y}px`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const res = await api.post("/auth/forgot-password", { email });
      setSuccess(true);
      setMessage(
        res.data?.message ||
          "Jika email terdaftar, tautan reset password telah dikirim."
      );
    } catch (error) {
      setSuccess(false);
      setMessage(
        error.response?.data?.message || "Terjadi kesalahan. Silakan coba lagi."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container" ref={authRef} onMouseMove={handleMouseMove}>
      <div className="auth-pattern-bg"></div>
      <div className="auth-pattern-interactive"></div>

      <motion.div
        className="auth-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Link to="/">
          <img src="/civitask_logo.png" alt="CIVITASK Logo" className="auth-logo" />
        </Link>
        <h1 className="auth-title">Lupa Kata Sandi</h1>
        <p className="auth-subtitle">
          Masukkan email Anda. Kami akan mengirimkan tautan untuk mengatur ulang
          kata sandi.
        </p>

        {message && (
          <div className={success ? "auth-success" : "auth-error"}>{message}</div>
        )}

        {!success && (
          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="input-group">
              <Mail className="input-icon" size={18} />
              <input
                className="input-field"
                name="email"
                type="email"
                placeholder="Alamat Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className={`btn auth-submit ${email && !loading ? "btn-primary" : "btn-disabled"}`}
              disabled={!email || loading}
            >
              {loading ? "Mengirim..." : "Kirim Tautan Reset"}
            </button>
          </form>
        )}

        <div className="auth-footer">
          Ingat kata sandi Anda?{" "}
          <Link to="/login" className="auth-link">
            Masuk di sini
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

export default ForgotPassword;
