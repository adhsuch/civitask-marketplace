import { useState, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import { motion } from "framer-motion";
import api from "../services/api";
import { setAuthData } from "../utils/authStorage";

function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const res = await api.post("/auth/login", form);

      setAuthData(res.data.token, res.data.user);

      navigate("/marketplace");
    } catch (error) {
      setMessage(error.response?.data?.message || "Gagal masuk. Periksa kembali email dan kata sandi Anda.");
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
        <h1 className="auth-title">Masuk ke Akun</h1>
        <p className="auth-subtitle">Silakan masukkan detail Anda untuk melanjutkan.</p>

        {message && <div className="auth-error">{message}</div>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="input-group">
            <Mail className="input-icon" size={18} />
            <input
              className="input-field"
              name="email"
              type="email"
              placeholder="Alamat Email"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="input-group">
            <Lock className="input-icon" size={18} />
            <input
              className="input-field"
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Kata Sandi"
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

          <div style={{ textAlign: "right", marginTop: "-8px" }}>
            <Link to="/forgot-password" className="auth-link">
              Lupa kata sandi?
            </Link>
          </div>

          <button
            type="submit"
            className={`btn auth-submit ${form.email && form.password ? 'btn-primary' : 'btn-disabled'}`}
            disabled={!(form.email && form.password)}
          >
            Masuk Sekarang
          </button>
        </form>

        <div className="auth-footer">
          Belum punya akun? <Link to="/register" className="auth-link">Daftar di sini</Link>
        </div>
      </motion.div>
    </div>
  );
}

export default Login;