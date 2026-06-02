import { useEffect, useState, useRef } from "react";
import { Link, useParams, useNavigate, useLocation } from "react-router-dom";
import { Search, User, X, Pencil, Camera, MessageCircle, Star, Briefcase, FileText } from "lucide-react";
import api from "../services/api";
import { getUser, getToken, setAuthData, clearAuthData } from "../utils/authStorage";

function Profile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [loggedInUser, setLoggedInUser] = useState(() => {
    return getUser();
  });

  const isOwnProfile = !id || (loggedInUser && parseInt(id) === loggedInUser.id);
  const profileIdToFetch = id || (loggedInUser ? loggedInUser.id : null);

  const [user, setUser] = useState(() => {
    if (location.state?.initialUser) {
      return {
        ...location.state.initialUser,
        reviewsGot: location.state.initialUser.reviewsGot || []
      };
    }
    return null;
  });
  
  // Modals state
  const [showEditModal, setShowEditModal] = useState(false);
  const [showSkillsModal, setShowSkillsModal] = useState(false);
  const [showReviewsModal, setShowReviewsModal] = useState(false);

  // Forms state
  const [form, setForm] = useState({
    name: "",
    bio: "",
    faculty: "",
    major: "",
    batch: "",
    whatsapp: "",
  });
  
  // Skills state for tagging
  const [skillsList, setSkillsList] = useState([]);
  const [skillInput, setSkillInput] = useState("");

  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!profileIdToFetch) {
      navigate("/login");
      return;
    }
    fetchProfile();
  }, [id]);

  const fetchProfile = async () => {
    try {
      const res = await api.get(`/users/${profileIdToFetch}`);
      setUser(res.data.user);

      if (isOwnProfile) {
        setAuthData(getToken(), res.data.user);
        setLoggedInUser(res.data.user);
        setForm({
          name: res.data.user.name || "",
          bio: res.data.user.bio || "",
          faculty: res.data.user.faculty || "",
          major: res.data.user.major || "",
          batch: res.data.user.batch || "",
          whatsapp: parseInitialWa(res.data.user.whatsapp),
        });
        
        if (res.data.user.skills) {
          try {
            setSkillsList(JSON.parse(res.data.user.skills));
          } catch(e) {
            setSkillsList(res.data.user.skills.split(",").filter(s => s.trim()));
          }
        }
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handleLogout = () => {
    clearAuthData();
    navigate("/login");
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const parseInitialWa = (wa) => {
    if (!wa) return "";
    let clean = wa.replace(/[^0-9]/g, '');
    if (clean.startsWith('62')) return clean.substring(2);
    if (clean.startsWith('0')) return clean.substring(1);
    return clean;
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      const finalForm = { ...form };
      if (finalForm.whatsapp) {
        let cleanWa = finalForm.whatsapp.replace(/[^0-9]/g, '');
        if (cleanWa.startsWith('0')) cleanWa = cleanWa.substring(1);
        finalForm.whatsapp = "62" + cleanWa;
      }
      await api.put("/users/me/profile", finalForm);
      setShowEditModal(false);
      fetchProfile();
    } catch(err) {
      alert("Gagal menyimpan profil");
    }
  };

  // Avatar Upload Logic (Base64)
  const handleAvatarClick = () => {
    if (isOwnProfile) fileInputRef.current?.click();
  };
  
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        try {
          await api.put("/users/me/profile", { ...form, avatarUrl: reader.result });
          fetchProfile();
        } catch(err) {
          alert("Gagal mengunggah foto");
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Skills Tagging Logic
  const handleAddSkill = (e) => {
    if (e.key === "Enter" && skillInput.trim()) {
      e.preventDefault();
      if (!skillsList.includes(skillInput.trim())) {
        setSkillsList([...skillsList, skillInput.trim()]);
      }
      setSkillInput("");
    }
  };
  const removeSkill = (skillToRemove) => {
    setSkillsList(skillsList.filter(s => s !== skillToRemove));
  };
  const handleSaveSkills = async () => {
    try {
      await api.put("/users/me/profile", { ...form, skills: JSON.stringify(skillsList) });
      setShowSkillsModal(false);
      fetchProfile();
    } catch(err) {
      alert("Gagal menyimpan skills");
    }
  };

  if (!user) return <div style={{ padding: "40px", textAlign: "center" }}>Memuat profil...</div>;

  // Format Whatsapp
  const formatWaLink = (wa) => {
    if (!wa) return "#";
    let formatted = wa.replace(/[^0-9]/g, '');
    if (formatted.startsWith('0')) formatted = '62' + formatted.substring(1);
    return `https://wa.me/${formatted}`;
  };

  // Safe parsing of skills for display
  let displaySkills = [];
  try { displaySkills = user.skills ? JSON.parse(user.skills) : []; } 
  catch(e) { displaySkills = user.skills ? user.skills.split(",") : []; }

  return (
    <div style={{ background: "var(--color-surface)", minHeight: "100vh" }}>
      {/* Top Navbar */}
      <nav className="app-navbar">
        <div className="app-navbar-left">
          <Link to="/">
            <img src="/civitask_logo.png" alt="CIVITASK Logo" className="nav-logo-small" />
          </Link>
        </div>
        <div className="app-navbar-center">
          <Link to="/marketplace" className="nav-link">Jelajahi Tugas</Link>
          <Link to="/tasks/create" className="nav-link">Buat Tugas</Link>
        </div>
        <div className="app-navbar-right">
          <div className="user-menu-wrapper">
            <Link to="/profile" className="user-avatar">
              {loggedInUser?.avatarUrl ? (
                <img src={loggedInUser.avatarUrl} alt="Profil" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
              ) : (
                <User size={18} />
              )}
            </Link>
            <div className="user-dropdown">
              <Link to="/profile" className="dropdown-item">Profil</Link>
              <Link to="/dashboard" className="dropdown-item">Dashboard</Link>
              <button onClick={handleLogout} className="dropdown-item text-danger">Keluar</button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Profile Content */}
      <main className="profile-layout">
        
        {/* Profile Header */}
        <div className="profile-header-card">
          <div className="profile-avatar-wrapper" onClick={handleAvatarClick}>
            {user.avatarUrl ? (
              <img src={user.avatarUrl} alt={user.name} className="profile-avatar-img" />
            ) : (
              <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#e2e8f0" }}>
                <User size={48} color="#94a3b8" />
              </div>
            )}
            {isOwnProfile && (
              <div className="profile-avatar-edit-overlay">
                <Camera size={24} />
              </div>
            )}
          </div>
          <input type="file" ref={fileInputRef} onChange={handleFileChange} style={{ display: "none" }} accept="image/*" />

          <div className="profile-info">
            <div className="profile-name-row">
              <h1>{user.name}</h1>
              {isOwnProfile && (
                <button className="icon-btn" onClick={() => setShowEditModal(true)}>
                  <Pencil size={18} />
                </button>
              )}
            </div>
            
            <p className="profile-subtitle">
              {user.faculty || "Fakultas Belum Diisi"} 
              {user.major ? ` • ${user.major}` : ""} 
              {user.batch ? ` • Angkatan ${user.batch}` : ""}
            </p>

            <div className="profile-stats-row">
              <div className="profile-stat-box">
                <span className="stat-value">{(user.ratingAvg || 0).toFixed(1)} <Star size={16} fill="var(--color-secondary)" style={{ display: "inline", marginBottom: "-2px" }} /></span>
                <span className="stat-label">Rating</span>
              </div>
              <div className="profile-stat-box">
                <span className="stat-value">{user.reviewsGot?.length || 0}</span>
                <span className="stat-label">Reviews</span>
              </div>
            </div>

            {isOwnProfile ? (
              <button className="btn btn-outline" onClick={() => setShowEditModal(true)}>
                Edit Profil
              </button>
            ) : (
              <a 
                href={formatWaLink(user.whatsapp)} 
                target="_blank" 
                rel="noreferrer" 
                className="btn btn-primary" 
                style={{ textDecoration: "none" }}
                onClick={(e) => {
                  if (!user.whatsapp) {
                    e.preventDefault();
                    alert("Pengguna ini belum mendaftarkan nomor WhatsApp.");
                  }
                }}
              >
                <MessageCircle size={18} /> Kirim Pesan
              </a>
            )}
          </div>
        </div>

        {/* Profile Details Sections */}
        <div className="profile-sections">
          <div className="profile-main-col">
            
            {/* Bio Section */}
            <div className="profile-section-card" style={{ marginBottom: "24px" }}>
              <div className="section-header-row">
                <h3>Tentang Saya</h3>
                {isOwnProfile && (
                  <button className="icon-btn" onClick={() => setShowEditModal(true)}>
                    <Pencil size={18} />
                  </button>
                )}
              </div>
              <p style={{ color: "var(--color-text-body)", lineHeight: "1.6" }}>
                {user.bio || (isOwnProfile ? "Ceritakan sedikit tentang dirimu..." : "Belum ada bio.")}
              </p>
            </div>

            {/* Skills Section */}
            <div className="profile-section-card">
              <div className="section-header-row">
                <h3>Keahlian (Top Skills)</h3>
                {isOwnProfile && (
                  <button className="icon-btn" onClick={() => setShowSkillsModal(true)}>
                    <Pencil size={18} />
                  </button>
                )}
              </div>
              <div className="skills-container">
                {displaySkills.length > 0 ? (
                  displaySkills.map((skill, idx) => (
                    <span key={idx} className="skill-tag">{skill}</span>
                  ))
                ) : (
                  <p style={{ color: "var(--color-text-muted)" }}>Belum ada keahlian yang ditambahkan.</p>
                )}
              </div>
            </div>
            
          </div>

          <div className="profile-side-col">
            
            {/* Recent Reviews */}
            <div className="profile-section-card">
              <div className="section-header-row">
                <h3>Ulasan Terbaru</h3>
              </div>
              
              {user.reviewsGot?.length > 0 ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  {user.reviewsGot.slice(0, 3).map((review) => (
                    <div key={review.id} style={{ borderBottom: "1px solid var(--color-outline)", paddingBottom: "12px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                        <strong>{review.reviewer?.name}</strong>
                        <span style={{ color: "#eab308", fontWeight: "bold" }}>★ {review.rating}</span>
                      </div>
                      <p style={{ fontSize: "14px", color: "var(--color-text-body)", margin: 0 }}>"{review.comment}"</p>
                    </div>
                  ))}
                  {user.reviewsGot?.length > 3 && (
                    <button className="btn btn-outline" style={{ width: "100%" }} onClick={() => setShowReviewsModal(true)}>
                      View All
                    </button>
                  )}
                </div>
              ) : (
                <p style={{ color: "var(--color-text-muted)", fontSize: "14px" }}>Belum ada ulasan.</p>
              )}
            </div>

          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="footer" style={{ marginTop: "60px" }}>
        <div className="container footer-container">
          <img src="/civitask_logo.png" alt="CIVITASK Logo" className="logo-img-small" />
          <p>© 2026 CIVITASK. All rights reserved.</p>
        </div>
      </footer>


      {/* MODALS */}
      {showEditModal && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Edit Profil</h2>
              <button className="icon-btn" onClick={() => setShowEditModal(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSaveProfile}>
              <div className="form-group">
                <label>Nama Lengkap</label>
                <input name="name" value={form.name} onChange={handleChange} required />
              </div>
              <div className="form-group" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div>
                  <label>Fakultas</label>
                  <input name="faculty" value={form.faculty} onChange={handleChange} placeholder="Misal: STEI" />
                </div>
                <div>
                  <label>Jurusan (Opsional)</label>
                  <input name="major" value={form.major} onChange={handleChange} placeholder="Misal: Teknik Informatika" />
                </div>
              </div>
              <div className="form-group" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div>
                  <label>Angkatan</label>
                  <input name="batch" type="number" value={form.batch} onChange={handleChange} placeholder="Misal: 2021" />
                </div>
                <div>
                  <label>Kontak WhatsApp</label>
                  <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--color-outline)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
                    <span style={{ padding: '10px 14px', background: 'var(--color-surface-low)', color: 'var(--color-text-muted)', fontWeight: '600', borderRight: '1px solid var(--color-outline)', fontSize: '14px' }}>+62</span>
                    <input name="whatsapp" value={form.whatsapp} onChange={handleChange} placeholder="81234xxxxxx" style={{ border: 'none', borderRadius: '0', flex: 1 }} />
                  </div>
                </div>
              </div>
              <div className="form-group">
                <label>Tentang Saya (Bio)</label>
                <textarea name="bio" value={form.bio} onChange={handleChange} rows="4" placeholder="Ceritakan sedikit tentang Anda..." />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: "8px" }}>Simpan Perubahan</button>
            </form>
          </div>
        </div>
      )}

      {showSkillsModal && (
        <div className="modal-overlay" onClick={() => setShowSkillsModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Edit Keahlian (Top Skills)</h2>
              <button className="icon-btn" onClick={() => setShowSkillsModal(false)}><X size={20} /></button>
            </div>
            <div className="form-group">
              <label>Ketik keahlian lalu tekan Enter</label>
              <input 
                type="text" 
                value={skillInput} 
                onChange={(e) => setSkillInput(e.target.value)} 
                onKeyDown={handleAddSkill}
                placeholder="Misal: ReactJS, Desain Grafis..."
              />
            </div>
            <div className="skills-container" style={{ margin: "16px 0", minHeight: "60px", padding: "16px", border: "1px dashed var(--color-outline)", borderRadius: "8px" }}>
              {skillsList.map((skill, idx) => (
                <span key={idx} className="skill-tag">
                  {skill} 
                  <X size={14} className="skill-tag-remove" onClick={() => removeSkill(skill)} />
                </span>
              ))}
              {skillsList.length === 0 && <span style={{ color: "var(--color-text-muted)", fontSize: "14px" }}>Belum ada skill ditambahkan</span>}
            </div>
            <button className="btn btn-primary" style={{ width: "100%" }} onClick={handleSaveSkills}>Simpan Keahlian</button>
          </div>
        </div>
      )}

      {showReviewsModal && (
        <div className="modal-overlay" onClick={() => setShowReviewsModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Semua Ulasan</h2>
              <button className="icon-btn" onClick={() => setShowReviewsModal(false)}><X size={20} /></button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              {user.reviewsGot?.map((review) => (
                <div key={review.id} style={{ borderBottom: "1px solid var(--color-outline)", paddingBottom: "16px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                    <strong style={{ fontSize: "16px" }}>{review.reviewer?.name}</strong>
                    <span style={{ color: "#eab308", fontWeight: "bold" }}>★ {review.rating} / 5</span>
                  </div>
                  <p style={{ fontSize: "14px", color: "var(--color-text-body)", margin: 0, lineHeight: "1.5" }}>"{review.comment}"</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Profile;