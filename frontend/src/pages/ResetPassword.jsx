import { useState, useRef } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Lock, Eye, EyeOff } from "lucide-react";
import { motion } from "framer-motion";
import api from "../services/api";

function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [form, setForm] = useState({ password: "", confirm: "" });
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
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

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (form.password.length < 8) {
      setSuccess(false);
      setMessage("Kata sandi minimal 8 karakter.");
      return;
    }

    if (form.password !== form.confirm) {
      setSuccess(false);
      setMessage("Konfirmasi kata sandi tidak cocok.");
      return;
    }

    setLoading(true);
    try {
      const res = await api.post("/auth/reset-password", {
        token,
        password: form.password,
      });
      setSuccess(true);
      setMessage(res.data?.message || "Kata sandi berhasil diperbarui.");
      setTimeout(() => navigate("/login"), 2000);
    } catch (error) {
      setSuccess(false);
      setMessage(
        error.response?.data?.message ||
          "Token tidak valid atau sudah kedaluwarsa."
      );
    } finally {
      setLoading(false);
    }
  };

  const canSubmit = form.password && form.confirm && !loading;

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
        <h1 className="auth-title">Atur Ulang Kata Sandi</h1>
        <p className="auth-subtitle">Masukkan kata sandi baru untuk akun Anda.</p>

        {message && (
          <div className={success ? "auth-success" : "auth-error"}>{message}</div>
        )}

        {!token ? (
          <div className="auth-error">
            Tautan tidak valid. Token reset tidak ditemukan.
          </div>
        ) : (
          !success && (
            <form className="auth-form" onSubmit={handleSubmit}>
              <div className="input-group">
                <Lock className="input-icon" size={18} />
                <input
                  className="input-field"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Kata Sandi Baru"
                  value={form.password}
                  onChange={handleChange}
                  required
                />
                <button
                  type="button"
                  className="input-action"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <div className="input-group">
                <Lock className="input-icon" size={18} />
                <input
                  className="input-field"
                  name="confirm"
                  type={showPassword ? "text" : "password"}
                  placeholder="Konfirmasi Kata Sandi"
                  value={form.confirm}
                  onChange={handleChange}
                  required
                />
              </div>

              <button
                type="submit"
                className={`btn auth-submit ${canSubmit ? "btn-primary" : "btn-disabled"}`}
                disabled={!canSubmit}
              >
                {loading ? "Memproses..." : "Simpan Kata Sandi Baru"}
              </button>
            </form>
          )
        )}

        <div className="auth-footer">
          <Link to="/login" className="auth-link">
            Kembali ke halaman Masuk
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

export default ResetPassword;
