import { useState, useRef } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { getToken } from "../utils/authStorage";
import { User, Search, Briefcase, TrendingUp, BookOpen, ShieldCheck, Star } from "lucide-react";
import { motion } from "framer-motion";
import "../index.css";

function Home() {
  const navigate = useNavigate();
  const token = getToken();
  const [emailInput, setEmailInput] = useState("");
  const heroRef = useRef(null);

  const handleMouseMove = (e) => {
    if (!heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    heroRef.current.style.setProperty("--mouse-x", `${x}px`);
    heroRef.current.style.setProperty("--mouse-y", `${y}px`);
  };

  if (token) {
    return <Navigate to="/marketplace" replace />;
  }

  const handleStartJourney = (e) => {
    e.preventDefault();
    navigate("/register", { state: { email: emailInput } });
  };

  // Framer motion variants
  const fadeUp = {
    hidden: { opacity: 0, y: 40 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2
      }
    }
  };

  return (
    <div className="landing-page">
      {/* Fixed Navbar */}
      <nav className="navbar">
        <div className="container nav-container">
          <div className="nav-logo">
            <img src="/civitask_logo.png" alt="CIVITASK Logo" className="logo-img" />
          </div>
          <Link to="/register" className="nav-action">
            <User size={18} />
            <span>Masuk/Daftar di sini!</span>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <header 
        className="hero" 
        ref={heroRef} 
        onMouseMove={handleMouseMove}
      >
        <div className="hero-pattern-bg"></div>
        <div className="hero-pattern-interactive"></div>
        <div className="container hero-inner">
          <motion.div 
            className="hero-content"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={fadeUp}
          >
            <div className="badge">🎓 MARKETPLACE MAHASISWA</div>
            <h1 className="hero-title">Dari Mahasiswa,<br/>Untuk Mahasiswa.</h1>
            <p className="hero-subtitle">
              Temukan bantuan akademis atau tawarkan keahlianmu. Platform terpercaya untuk berkolaborasi, belajar, dan menghasilkan uang tambahan di kampus.
            </p>
            <div className="hero-actions">
              <Link to="/register" className="btn btn-primary">
                Find Help <Search size={18} />
              </Link>
              <Link to="/register" className="btn btn-outline">
                Offer Help <Briefcase size={18} />
              </Link>
            </div>
          </motion.div>

          <motion.div 
            className="hero-graphics"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={staggerContainer}
          >
            <motion.div variants={fadeUp} className="graphic-card card-1">
              <img src="/desainn.jpeg" alt="Desain Poster" className="card-image" />
              <div className="graphic-header">
                <div className="graphic-icon bg-purple"><Star size={14} color="white" /></div>
                <span className="price-tag">Rp 150k</span>
              </div>
              <h4>Bantu Desain Poster ITB x PERSIB</h4>
              <p>Brandon Zeko - STEI-K'24</p>
            </motion.div>
            
            <motion.div variants={fadeUp} className="graphic-card card-2">
              <img src="/kalkulus.webp" alt="Tutor Kalkulus" className="card-image" />
              <div className="graphic-header">
                <div className="graphic-icon bg-blue"><BookOpen size={14} color="white" /></div>
                <span className="price-tag">Rp 200k</span>
              </div>
              <h4>Dicari Tutor Kalkulus Dasar</h4>
              <p>Achmad Fauzi - FMIPA'24</p>
            </motion.div>
          </motion.div>
        </div>
      </header>

      {/* Value Proposition */}
      <motion.section 
        className="values-section container"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={staggerContainer}
      >
        <motion.div variants={fadeUp} className="section-header">
          <h2>Mengapa Harus CIVITASK?</h2>
          <p>Platform yang didesain khusus untuk kebutuhan mahasiswa, memastikan keamanan, relevansi, dan kemudahan dalam setiap interaksi.</p>
        </motion.div>
        
        <div className="values-grid">
          <motion.div variants={fadeUp} className="value-card bg-light-purple">
            <div className="value-icon"><TrendingUp size={24} color="#0056d2" /></div>
            <h3>Bangun Portofolio</h3>
            <p>Ubah tugas menjadi pengalaman nyata. Setiap pekerjaan yang diselesaikan menambah nilai CV Anda sebelum lulus.</p>
          </motion.div>
          <motion.div variants={fadeUp} className="value-card bg-light-blue">
            <div className="value-icon"><BookOpen size={24} color="#0056d2" /></div>
            <h3>Tugas Akademis & Praktis</h3>
            <p>Dari asistensi riset, bimbingan tutor, hingga desain grafis kepanitiaan. Semua kebutuhan kampus ada di sini.</p>
          </motion.div>
          <motion.div variants={fadeUp} className="value-card bg-white">
            <div className="value-icon"><ShieldCheck size={24} color="#0056d2" /></div>
            <h3>Pembayaran Aman</h3>
            <p>Sistem escrow memastikan dana ditahan dengan aman hingga tugas selesai dan disetujui oleh kedua belah pihak.</p>
          </motion.div>
        </div>
      </motion.section>

      {/* Testimonials */}
      <motion.section 
        className="testimonials-section container"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={staggerContainer}
      >
        <motion.div variants={fadeUp} className="section-header">
          <h2>Kata Mereka yang Sudah Bergabung</h2>
        </motion.div>
        
        <div className="testimonials-grid">
          <motion.div variants={fadeUp} className="testimonial-card">
            <div className="stars">★★★★★</div>
            <p className="quote">"Sangat membantu saat saya butuh tutor statistik mendadak sebelum UTS. Dapat tutor mahasiswa senior yang penjelasannya lebih mudah dimengerti."</p>
            <div className="author">
              <div className="avatar bg-blue-100">A</div>
              <div>
                <strong>Adit</strong>
                <span>SBM'24</span>
              </div>
            </div>
          </motion.div>
          <motion.div variants={fadeUp} className="testimonial-card">
            <div className="stars">★★★★★</div>
            <p className="quote">"Platform bagus buat cari uang jajan tambahan dari skill desain grafis saya. Client-nya sesama mahasiswa, jadi komunikasinya lebih nyambung."</p>
            <div className="author">
              <div className="avatar bg-purple-100">KS</div>
              <div>
                <strong>Kyan Saktya</strong>
                <span>STEI-K'19</span>
              </div>
            </div>
          </motion.div>
          <motion.div variants={fadeUp} className="testimonial-card">
            <div className="stars">★★★★☆</div>
            <p className="quote">"UI-nya clean banget. Pas butuh bantuan translate paper untuk jurnal, proses posting sampai deal cepat dan aman. Recommended."</p>
            <div className="author">
              <div className="avatar bg-teal-100">IA</div>
              <div>
                <strong>Irfan Aryanto</strong>
                <span>FTTM'23</span>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.section>

      {/* Bottom CTA */}
      <motion.section 
        className="cta-section"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.5 }}
        variants={fadeUp}
      >
        <div className="container cta-container">
          <h2>Mulai Perjalanan Akademismu Hari Ini</h2>
          <p>Bergabunglah dengan ribuan mahasiswa lainnya untuk berkolaborasi, belajar, dan berkembang bersama.</p>
          
          <form className="cta-form" onSubmit={handleStartJourney}>
            <input 
              type="email" 
              placeholder="Email" 
              required
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">Daftar Sekarang</button>
          </form>
          <div className="cta-note"><ShieldCheck size={12} /> Gratis untuk mendaftar. Data aman.</div>
        </div>
      </motion.section>

      {/* Footer */}
      <footer className="footer">
        <div className="container footer-container">
          <img src="/civitask_logo.png" alt="CIVITASK Logo" className="logo-img-small" />
          <p>© 2026 CIVITASK. All rights reserved.</p>
        </div>
      </footer>

      {/* Local Styles */}
      <style>{`
        .landing-page {
          padding-top: 80px; 
        }
        .navbar {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          height: 80px;
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(8px);
          border-bottom: 1px solid var(--color-outline);
          z-index: 100;
          display: flex;
          align-items: center;
        }
        .nav-container {
          display: flex;
          justify-content: space-between;
          align-items: center;
          width: 100%;
        }
        .logo-img {
          height: 32px;
          object-fit: contain;
        }
        .nav-action {
          display: flex;
          align-items: center;
          gap: 8px;
          color: var(--color-primary);
          font-weight: 600;
          font-size: 14px;
          transition: opacity 0.2s;
        }
        .nav-action:hover {
          opacity: 0.8;
        }
        .hero {
          position: relative;
          background-color: var(--color-surface-container);
          overflow: hidden;
        }
        .hero-pattern-bg {
          position: absolute;
          inset: 0;
          background-image: radial-gradient(rgba(0, 0, 0, 0.15) 1.5px, transparent 1.5px);
          background-size: 32px 32px;
          z-index: 0;
        }
        .hero-pattern-interactive {
          position: absolute;
          inset: 0;
          background-image: radial-gradient(var(--color-primary) 2.5px, transparent 2.5px);
          background-size: 32px 32px;
          z-index: 0;
          opacity: 0;
          pointer-events: none;
          mask-image: radial-gradient(circle 120px at var(--mouse-x, -100px) var(--mouse-y, -100px), black 0%, transparent 100%);
          -webkit-mask-image: radial-gradient(circle 120px at var(--mouse-x, -100px) var(--mouse-y, -100px), black 0%, transparent 100%);
          transition: opacity 0.3s;
        }
        .hero:hover .hero-pattern-interactive {
          opacity: 1;
        }
        .hero-inner {
          position: relative;
          z-index: 1;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 40px;
          padding: 100px 24px;
          align-items: center;
        }
        .badge {
          display: inline-block;
          padding: 6px 12px;
          background: var(--color-primary-fixed);
          color: var(--color-primary);
          border-radius: var(--radius-full);
          font-size: 12px;
          font-weight: 700;
          margin-bottom: 24px;
        }
        .hero-title {
          font-size: 48px;
          line-height: 1.1;
          color: var(--color-secondary);
          margin-bottom: 20px;
          letter-spacing: -0.02em;
        }
        .hero-title br {
          display: block;
        }
        .hero-subtitle {
          font-size: 18px;
          color: var(--color-text-body);
          margin-bottom: 40px;
          line-height: 1.6;
        }
        .hero-actions {
          display: flex;
          gap: 16px;
        }
        .btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 12px 24px;
          border-radius: var(--radius-md);
          font-weight: 600;
          font-size: 16px;
          transition: all 0.2s ease;
        }
        .btn-primary {
          background: var(--color-primary);
          color: white;
        }
        .btn-primary:hover {
          background: var(--color-primary-hover);
        }
        .btn-outline {
          background: white;
          color: var(--color-primary);
          border: 1px solid var(--color-primary);
        }
        .btn-outline:hover {
          background: var(--color-surface-low);
        }
        .hero-graphics {
          position: relative;
          height: 440px;
          display: flex;
          justify-content: center;
          align-items: center;
        }
        .graphic-card {
          position: absolute;
          background: white;
          padding: 16px;
          border-radius: var(--radius-lg);
          box-shadow: 0 12px 32px rgba(0, 11, 61, 0.08);
          width: 300px;
          border: 1px solid var(--color-outline);
        }
        .card-1 {
          top: 10px;
          left: 10px;
          z-index: 2;
        }
        .card-2 {
          bottom: 10px;
          right: 10px;
          z-index: 1;
        }
        .card-image {
          width: 100%;
          height: 140px;
          object-fit: cover;
          border-radius: var(--radius-sm);
          margin-bottom: 16px;
          background: #eee;
        }
        .graphic-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
        }
        .graphic-icon {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .bg-purple { background: #8b5cf6; }
        .bg-blue { background: #3b82f6; }
        .price-tag {
          background: #e0f2fe;
          color: #0369a1;
          padding: 4px 8px;
          border-radius: var(--radius-sm);
          font-size: 12px;
          font-weight: 700;
        }
        .graphic-card h4 {
          font-size: 14px;
          margin-bottom: 4px;
        }
        .graphic-card p {
          font-size: 12px;
          color: var(--color-text-muted);
        }
        .section-header {
          text-align: center;
          max-width: 600px;
          margin: 0 auto 48px;
        }
        .section-header h2 {
          font-size: 32px;
          margin-bottom: 16px;
        }
        .section-header p {
          color: var(--color-text-body);
        }
        .values-section {
          padding: 100px 24px;
        }
        .values-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 24px;
        }
        .value-card {
          padding: 32px;
          border-radius: var(--radius-lg);
          border: 1px solid var(--color-outline);
        }
        .bg-light-purple { background: #f3f4ff; }
        .bg-light-blue { background: #f0f9ff; }
        .bg-white { background: white; }
        .value-icon {
          margin-bottom: 20px;
          background: white;
          width: 48px;
          height: 48px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: var(--radius-md);
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
        }
        .value-card h3 {
          font-size: 20px;
          margin-bottom: 12px;
        }
        .value-card p {
          color: var(--color-text-body);
          font-size: 14px;
          line-height: 1.6;
        }
        .testimonials-section {
          padding: 100px 24px;
          background: white;
        }
        .testimonials-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 24px;
        }
        .testimonial-card {
          background: var(--color-surface);
          padding: 32px;
          border-radius: var(--radius-lg);
          display: flex;
          flex-direction: column;
          gap: 24px;
          border: 1px solid var(--color-outline);
        }
        .stars {
          color: #475183;
          font-size: 18px;
          letter-spacing: 2px;
        }
        .quote {
          font-style: italic;
          color: var(--color-text-body);
          flex-grow: 1;
        }
        .author {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 14px;
        }
        .bg-blue-100 { background: #dbeafe; color: #1e40af; }
        .bg-purple-100 { background: #f3e8ff; color: #6b21a8; }
        .bg-teal-100 { background: #ccfbf1; color: #0f766e; }
        .author strong {
          display: block;
          font-size: 14px;
          color: var(--color-secondary);
        }
        .author span {
          display: block;
          font-size: 12px;
          color: var(--color-text-muted);
        }
        .cta-section {
          background: var(--color-primary);
          padding: 100px 24px;
          color: white;
          text-align: center;
        }
        .cta-container {
          max-width: 600px;
          margin: 0 auto;
        }
        .cta-section h2 {
          font-size: 32px;
          margin-bottom: 16px;
        }
        .cta-section p {
          color: var(--color-primary-fixed);
          margin-bottom: 40px;
          font-size: 18px;
        }
        .cta-form {
          display: flex;
          background: white;
          padding: 8px;
          border-radius: var(--radius-lg);
          gap: 8px;
          margin-bottom: 16px;
        }
        .cta-form input {
          flex-grow: 1;
          border: none;
          padding: 0 16px;
          font-size: 16px;
          outline: none;
          background: transparent;
          color: var(--color-secondary);
        }
        .cta-note {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          font-size: 12px;
          color: var(--color-primary-fixed);
        }
        .footer {
          background: var(--color-surface-low);
          padding: 40px 24px;
          border-top: 1px solid var(--color-outline);
        }
        .footer-container {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .logo-img-small {
          height: 24px;
          object-fit: contain;
          filter: grayscale(100%) opacity(0.7);
        }
        .footer p {
          color: var(--color-text-muted);
          font-size: 14px;
        }
        @media (max-width: 768px) {
          .hero-inner, .values-grid, .testimonials-grid {
            grid-template-columns: 1fr;
          }
          .hero-title {
            font-size: 36px;
          }
          .cta-form {
            flex-direction: column;
            background: transparent;
            padding: 0;
          }
          .cta-form input {
            background: white;
            padding: 16px;
            border-radius: var(--radius-md);
            margin-bottom: 8px;
          }
          .hero-graphics {
            height: 500px;
          }
        }
      `}</style>
    </div>
  );
}

export default Home;