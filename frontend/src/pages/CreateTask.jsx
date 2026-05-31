import { useEffect, useState, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { User, CloudUpload, ChevronDown } from "lucide-react";
import api from "../services/api";

function CreateTask() {
  const navigate = useNavigate();
  const userStr = localStorage.getItem("user");
  const user = userStr ? JSON.parse(userStr) : null;

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    title: "",
    categoryId: "",
    description: "",
    budget: "",
    deadline: "",
    locationType: "",
    estimatedTime: "",
    attachmentUrl: "",
  });

  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  const fetchCategories = async () => {
    try {
      const res = await api.get("/categories");
      let fetched = res.data.categories || [];
      const lainnyaItem = fetched.find(c => c.name === "Lainnya");
      let sorted = fetched.filter(c => c.name !== "Lainnya");
      if (lainnyaItem) sorted.push(lainnyaItem);
      setCategories(sorted);
    } catch (error) {
      console.log("Fetch categories error:", error);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        alert("File terlalu besar. Maksimal 10MB.");
        return;
      }
      setIsUploading(true);
      const reader = new FileReader();
      reader.onloadend = () => {
        setForm({ ...form, attachmentUrl: reader.result });
        setIsUploading(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.size > 10 * 1024 * 1024) {
        alert("File terlalu besar. Maksimal 10MB.");
        return;
      }
      setIsUploading(true);
      const reader = new FileReader();
      reader.onloadend = () => {
        setForm({ ...form, attachmentUrl: reader.result });
        setIsUploading(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/tasks", form);
      navigate("/marketplace");
    } catch (error) {
      alert(error.response?.data?.message || "Gagal membuat tugas. Pastikan semua field wajib terisi dan database sudah di-update.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div style={{ background: "var(--color-surface)", minHeight: "100vh" }}>
      {/* Navbar */}
      <nav className="app-navbar">
        <div className="app-navbar-left">
          <Link to="/">
            <img src="/civitask_logo.png" alt="CIVITASK Logo" className="nav-logo-small" />
          </Link>
        </div>
        <div className="app-navbar-center">
          <Link to="/marketplace" className="nav-link">Jelajahi Tugas</Link>
          <Link to="/tasks/create" className="nav-link active">Buat Tugas</Link>
        </div>
        <div className="app-navbar-right">
          <div className="user-menu-wrapper">
            <Link to="/profile" className="user-avatar">
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt="Profil" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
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

      {/* Main Content */}
      <main className="create-task-layout">
        <div className="create-task-header">
          <h1>Buat Tugas Baru</h1>
          <p>Isi detail di bawah ini untuk memposting tugas Anda ke komunitas.</p>
        </div>

        <div className="create-task-card">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Judul Tugas</label>
              <input
                name="title"
                placeholder="Contoh: Desain Logo untuk Proyek Komunitas"
                value={form.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Kategori</label>
              <div className="select-wrapper">
                <select name="categoryId" value={form.categoryId} onChange={handleChange} required>
                  <option value="" disabled>Pilih kategori yang sesuai</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                  {/* Fallback for "Lainnya" if SQL wasn't run correctly, though it might error on backend if ID is invalid. We assume SQL was run. */}
                </select>
                <ChevronDown size={18} className="select-icon" />
              </div>
            </div>

            <div className="form-group">
              <label>Deskripsi Tugas</label>
              <textarea
                name="description"
                placeholder="Jelaskan secara detail apa yang perlu dikerjakan, kualifikasi yang dibutuhkan, dan ekspektasi hasil..."
                value={form.description}
                onChange={handleChange}
                rows="5"
                required
              />
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label>Anggaran (Rp)</label>
                <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--color-outline)', borderRadius: 'var(--radius-md)', overflow: 'hidden', background: 'white' }}>
                  <span style={{ padding: '10px 14px', color: 'var(--color-text-muted)', fontSize: '14px' }}>Rp</span>
                  <input
                    name="budget"
                    type="number"
                    placeholder="0"
                    value={form.budget}
                    onChange={handleChange}
                    style={{ border: 'none', borderRadius: '0', flex: 1, paddingLeft: 0 }}
                    required
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Tenggat Waktu</label>
                <input
                  name="deadline"
                  type="date"
                  value={form.deadline}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group" style={{ marginTop: "16px" }}>
              <label>Tipe Lokasi</label>
              <div className="radio-group">
                <label className="radio-label">
                  <input type="radio" name="locationType" value="Remote (Daring)" onChange={handleChange} checked={form.locationType === "Remote (Daring)"} required />
                  <span>Remote (Daring)</span>
                </label>
                <label className="radio-label">
                  <input type="radio" name="locationType" value="On-site (Di tempat)" onChange={handleChange} checked={form.locationType === "On-site (Di tempat)"} required />
                  <span>On-site (Di tempat)</span>
                </label>
                <label className="radio-label">
                  <input type="radio" name="locationType" value="Lainnya" onChange={handleChange} checked={form.locationType === "Lainnya"} required />
                  <span>Lainnya</span>
                </label>
              </div>
            </div>

            <div className="form-group">
              <label>Estimasi Waktu Pengerjaan</label>
              <input
                name="estimatedTime"
                placeholder="Contoh: 2-3 hari, 10 jam"
                value={form.estimatedTime}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Lampiran (Opsional)</label>
              <div 
                className="upload-area" 
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
              >
                <CloudUpload size={32} className="upload-icon" />
                {isUploading ? (
                  <p className="upload-text">Memproses file...</p>
                ) : form.attachmentUrl ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                    <p className="upload-text" style={{ color: "var(--color-primary)", fontWeight: "600", margin: 0 }}>File berhasil dilampirkan! Klik kotak untuk mengganti.</p>
                    <button 
                      type="button" 
                      onClick={(e) => { e.stopPropagation(); setForm({ ...form, attachmentUrl: "" }); }}
                      style={{ background: 'none', border: '1px solid #dc2626', color: '#dc2626', padding: '4px 12px', borderRadius: '4px', fontSize: '12px', cursor: 'pointer', fontWeight: '500' }}
                    >
                      Hapus Lampiran
                    </button>
                  </div>
                ) : (
                  <>
                    <p className="upload-text">Tarik & lepas file di sini, atau <span style={{ color: "var(--color-primary)", fontWeight: "600" }}>Pilih File</span></p>
                    <p className="upload-subtext">Maks. ukuran 10MB (PDF, JPG, PNG, DOCX)</p>
                  </>
                )}
                <input type="file" ref={fileInputRef} onChange={handleFileChange} style={{ display: "none" }} />
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "32px" }}>
              <button type="submit" className="btn btn-primary">
                Unggah Tugas
              </button>
            </div>
          </form>
        </div>
      </main>

      {/* Footer */}
      <footer className="footer" style={{ marginTop: "60px" }}>
        <div className="container footer-container">
          <img src="/civitask_logo.png" alt="CIVITASK Logo" className="logo-img-small" />
          <p>© 2026 CIVITASK. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default CreateTask;