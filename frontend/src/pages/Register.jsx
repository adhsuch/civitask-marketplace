import { useState, useRef } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { Mail, Lock, User, Eye, EyeOff } from "lucide-react";
import { motion } from "framer-motion";
import api from "../services/api";

function Register() {
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    name: "",
    email: location.state?.email || "",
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
      await api.post("/auth/register", form);
      // Automatically redirect to login with a success state parameter if you wanted to, 
      // but for now let's just navigate. The backend might not log them in automatically.
      navigate("/login");
    } catch (error) {
      setMessage(error.response?.data?.message || "Gagal mendaftar. Silakan coba lagi.");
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
        <h1 className="auth-title">Daftar Akun Baru</h1>
        <p className="auth-subtitle">Bergabunglah dengan marketplace mahasiswa pertama.</p>

        {message && <div className="auth-error">{message}</div>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="input-group">
            <User className="input-icon" size={18} />
            <input
              className="input-field"
              name="name"
              type="text"
              placeholder="Nama Lengkap"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>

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

          <button 
            type="submit" 
            className={`btn auth-submit ${form.name && form.email && form.password ? 'btn-primary' : 'btn-disabled'}`}
            disabled={!(form.name && form.email && form.password)}
          >
            Daftar Sekarang
          </button>
        </form>

        <div className="auth-footer">
          Sudah punya akun? <Link to="/login" className="auth-link">Masuk di sini</Link>
        </div>
      </motion.div>
    </div>
  );
}

export default Register;