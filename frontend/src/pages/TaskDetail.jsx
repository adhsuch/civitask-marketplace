import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { 
  User, ArrowLeft, Banknote, Calendar, Clock, 
  MessageCircle, Star, FileText, CheckCircle2,
  X, Trash2
} from "lucide-react";
import api from "../services/api";
import { getUser, clearAuthData } from "../utils/authStorage";
import { io } from "socket.io-client";

function TaskDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const currentUser = getUser();

  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Apply state
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showConfirmApplyModal, setShowConfirmApplyModal] = useState(false);
  const [showDeleteAppModal, setShowDeleteAppModal] = useState(false);
  const [isNegotiating, setIsNegotiating] = useState(false);
  const [form, setForm] = useState({
    message: "",
    bidPrice: "",
  });
  
  // Review state
  const [reviewForm, setReviewForm] = useState({
    rating: "",
    comment: "",
  });

  const fetchTask = async () => {
    try {
      const res = await api.get(`/tasks/${id}`);
      setTask(res.data.task);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTask();

    const socket = io(import.meta.env.VITE_API_URL || "http://localhost:5000");
    socket.emit("joinTask", id);

    socket.on("application_update", () => {
      fetchTask();
    });

    return () => {
      socket.disconnect();
    };
  }, [id]);

  const handleApply = async () => {
    try {
      const myApplication = task?.applications?.find(a => a.applicantId === currentUser?.id);
      if (myApplication) {
        await api.patch(`/applications/${myApplication.id}`, form);
        alert("Berhasil memperbarui lamaran!");
      } else {
        await api.post(`/tasks/${id}/apply`, form);
        alert("Berhasil melamar tugas!");
      }
      setShowConfirmApplyModal(false);
      setShowApplyModal(false);
      fetchTask();
    } catch (error) {
      alert(error.response?.data?.message || "Gagal menyimpan lamaran");
      setShowConfirmApplyModal(false);
    }
  };

  const handleDeleteApp = async () => {
    try {
      const myApplication = task?.applications?.find(a => a.applicantId === currentUser?.id);
      if (myApplication) {
        await api.delete(`/applications/${myApplication.id}`);
        alert("Lamaran berhasil dibatalkan!");
      }
      setShowDeleteAppModal(false);
      fetchTask();
    } catch (error) {
      alert(error.response?.data?.message || "Gagal membatalkan lamaran");
      setShowDeleteAppModal(false);
    }
  };

  const handleAccept = async (applicationId) => {
    try {
      await api.patch(`/applications/${applicationId}/accept`);
      alert("Lamaran diterima!");
      fetchTask();
    } catch (error) {
      alert(error.response?.data?.message || "Gagal menerima lamaran");
    }
  };

  const handleComplete = async () => {
    try {
      await api.patch(`/tasks/${id}/complete`);
      alert("Tugas diselesaikan!");
      fetchTask();
    } catch (error) {
      alert(error.response?.data?.message || "Gagal menyelesaikan tugas");
    }
  };

  const handleReview = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/reviews/tasks/${id}`, reviewForm);
      alert("Review berhasil dikirim!");
      fetchTask();
    } catch (error) {
      alert(error.response?.data?.message || "Gagal mengirim review");
    }
  };

  const confirmDeleteTask = async () => {
    try {
      await api.delete(`/tasks/${id}`);
      alert("Tugas berhasil dihapus dari database!");
      navigate("/marketplace");
    } catch (error) {
      alert(error.response?.data?.message || "Gagal menghapus tugas");
      setShowDeleteModal(false);
    }
  };

  const handleLogout = () => {
    clearAuthData();
    navigate("/login");
  };

  const handleBack = () => {
    navigate(-1);
  };

  const getStatusStyle = (status) => {
    switch(status) {
      case 'OPEN': return { background: '#e0f2fe', color: '#0284c7' };
      case 'IN_PROGRESS': return { background: '#fef3c7', color: '#d97706' };
      case 'COMPLETED': return { background: '#dcfce7', color: '#16a34a' };
      case 'CANCELLED': return { background: '#fee2e2', color: '#dc2626' };
      default: return { background: '#f1f5f9', color: '#64748b' };
    }
  };

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: 'var(--color-surface)' }}>
      <p style={{ color: 'var(--color-text-muted)' }}>Memuat detail tugas...</p>
    </div>
  );

  if (!task) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: 'var(--color-surface)' }}>
      <p style={{ color: 'var(--color-text-muted)' }}>Tugas tidak ditemukan.</p>
    </div>
  );

  const isOwner = currentUser?.id === task.ownerId;
  const hasApplied = task.applications?.some(a => a.applicantId === currentUser?.id);
  const hasReviewed = task.reviews?.some(r => r.reviewerId === currentUser?.id);
  
  // Formatting dates
  const postedDate = new Date(task.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  const deadlineDate = new Date(task.deadline).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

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
          <Link to="/tasks/create" className="nav-link">Buat Tugas</Link>
        </div>
        <div className="app-navbar-right">
          <div className="user-menu-wrapper">
            <Link to="/profile" className="user-avatar" title="Lihat Profil">
              {currentUser?.avatarUrl ? (
                <img src={currentUser.avatarUrl} alt="Profil" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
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

      {/* Main Layout */}
      <div className="task-detail-layout">
        
        {/* Left Content */}
        <div className="task-detail-main">
          
          <Link to="/marketplace" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--color-text-muted)', textDecoration: 'none', fontWeight: '500', width: 'fit-content' }}>
            <ArrowLeft size={18} />
            Kembali ke Marketplace
          </Link>

          <div>
            <div className="task-header-badges">
              <span className="task-badge-blue">{task.category?.name || "LAINNYA"}</span>
              <span className="task-badge-gray">{task.locationType || "REMOTE"}</span>
              <span className="task-badge-gray" style={getStatusStyle(task.status)}>STATUS: {task.status}</span>
            </div>
            
            <h1 style={{ fontSize: '36px', color: 'var(--color-secondary)', lineHeight: '1.2', marginBottom: '24px' }}>
              {task.title}
            </h1>

            <div className="task-quick-info">
              <div className="quick-info-item">
                <div className="quick-info-icon"><Banknote size={20} /></div>
                <div>
                  <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: '500' }}>Anggaran</div>
                  <div style={{ fontWeight: '600', color: 'var(--color-text-body)' }}>Rp {task.budget.toLocaleString('id-ID')}</div>
                </div>
              </div>
              <div className="quick-info-item">
                <div className="quick-info-icon"><Calendar size={20} /></div>
                <div>
                  <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: '500' }}>Tenggat Waktu</div>
                  <div style={{ fontWeight: '600', color: 'var(--color-text-body)' }}>{deadlineDate}</div>
                </div>
              </div>
              <div className="quick-info-item">
                <div className="quick-info-icon"><Clock size={20} /></div>
                <div>
                  <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: '500' }}>Estimasi Waktu</div>
                  <div style={{ fontWeight: '600', color: 'var(--color-text-body)' }}>{task.estimatedTime || "Tidak ditentukan"}</div>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h2 style={{ fontSize: '24px', color: 'var(--color-secondary)', marginBottom: '16px' }}>Deskripsi Tugas</h2>
            <div style={{ color: 'var(--color-text-body)', lineHeight: '1.6', whiteSpace: 'pre-line' }}>
              {task.description}
            </div>
          </div>

          {task.attachmentUrl && (
            <div>
              <h2 style={{ fontSize: '20px', color: 'var(--color-secondary)', marginBottom: '16px' }}>Lampiran</h2>
              <a href={task.attachmentUrl} download="Lampiran_Tugas" style={{ display: 'inline-flex', alignItems: 'center', gap: '12px', padding: '16px', border: '1px solid var(--color-outline)', borderRadius: 'var(--radius-md)', textDecoration: 'none', color: 'var(--color-primary)', fontWeight: '500', background: 'white' }}>
                <FileText size={24} />
                Unduh File Lampiran
              </a>
            </div>
          )}

          {/* Section Pelamar & Review Khusus Owner/Pekerja */}
          <hr style={{ border: 'none', borderTop: '1px solid var(--color-outline)', margin: '16px 0' }} />
          
          {isOwner && (
            <div>
              <h2 style={{ fontSize: '20px', color: 'var(--color-secondary)', marginBottom: '16px' }}>Daftar Pelamar ({task.applications?.length || 0})</h2>
              
              {task.applications?.length === 0 ? (
                <p style={{ color: 'var(--color-text-muted)' }}>Belum ada yang melamar tugas ini.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {task.applications.map((app) => (
                    <div key={app.id} style={{ padding: '20px', border: '1px solid var(--color-outline)', borderRadius: 'var(--radius-md)', background: 'white' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                        <div>
                          <Link to={`/profile/${app.applicant?.id}`} style={{ fontWeight: '600', color: 'var(--color-secondary)', textDecoration: 'none', fontSize: '16px' }}>
                            {app.applicant?.name}
                          </Link>
                          <div style={{ color: 'var(--color-text-muted)', fontSize: '14px', marginTop: '4px' }}>
                            Penawaran: <strong style={{ color: 'var(--color-primary)' }}>Rp {app.bidPrice.toLocaleString('id-ID')}</strong>
                          </div>
                        </div>
                        <span className="task-badge-gray">{app.status}</span>
                      </div>
                      <p style={{ color: 'var(--color-text-body)', fontSize: '14px', fontStyle: 'italic', background: 'var(--color-surface-low)', padding: '12px', borderRadius: '4px' }}>
                        "{app.message}"
                      </p>
                      
                      {task.status === "OPEN" && app.status === "PENDING" && (
                        <button onClick={() => handleAccept(app.id)} className="btn btn-primary" style={{ marginTop: '16px' }}>
                          Terima Lamaran
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {isOwner && task.status === "IN_PROGRESS" && (
            <div style={{ padding: '24px', background: 'var(--color-surface-low)', borderRadius: 'var(--radius-lg)', textAlign: 'center' }}>
              <h3 style={{ marginBottom: '16px' }}>Tugas sedang dikerjakan!</h3>
              <button onClick={handleComplete} className="btn btn-primary">
                Tandai Tugas Selesai
              </button>
            </div>
          )}

          {task.status === "COMPLETED" && isOwner && (
            <div style={{ padding: '24px', background: 'white', border: '1px solid var(--color-outline)', borderRadius: 'var(--radius-lg)' }}>
              {hasReviewed ? (
                <div style={{ textAlign: 'center', padding: '16px' }}>
                  <Star size={40} color="#f59e0b" fill="#f59e0b" style={{ marginBottom: '12px' }} />
                  <h2 style={{ fontSize: '20px', marginBottom: '8px', color: 'var(--color-text-body)' }}>Ulasan Terkirim</h2>
                  <p style={{ color: 'var(--color-text-muted)' }}>Anda sudah memberikan ulasan untuk tugas ini. Terima kasih atas partisipasi Anda!</p>
                </div>
              ) : (
                <>
                  <h2 style={{ fontSize: '20px', marginBottom: '16px' }}>Beri Ulasan</h2>
                  <form onSubmit={handleReview}>
                    <div className="form-group">
                      <label>Rating (1-5)</label>
                      <input
                        name="rating"
                        type="number"
                        min="1"
                        max="5"
                        value={reviewForm.rating}
                        onChange={(e) => setReviewForm({...reviewForm, rating: e.target.value})}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Komentar</label>
                      <textarea
                        name="comment"
                        value={reviewForm.comment}
                        onChange={(e) => setReviewForm({...reviewForm, comment: e.target.value})}
                        rows="3"
                        required
                      />
                    </div>
                    <button type="submit" className="btn btn-primary">Kirim Ulasan</button>
                  </form>
                </>
              )}
            </div>
          )}

        </div>

        {/* Right Sidebar */}
        <div className="task-detail-sidebar">
          
          <div className="apply-box">
            {isOwner ? (
              <div>
                <h3 style={{ color: 'var(--color-secondary)', marginBottom: '8px' }}>Tugas Anda</h3>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '14px' }}>Anda adalah pembuat tugas ini.</p>
                <button onClick={() => setShowDeleteModal(true)} className="btn btn-outline" style={{ width: '100%', marginTop: '16px', color: '#dc2626', borderColor: '#dc2626' }}>
                  <Trash2 size={18} style={{ marginRight: '8px', display: 'inline-block', verticalAlign: 'middle' }} />
                  Hapus Tugas
                </button>
              </div>
            ) : task.status !== "OPEN" ? (
              <div>
                <h3 style={{ color: '#d97706', marginBottom: '8px' }}>Ditutup</h3>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '14px' }}>Tugas ini sudah tidak menerima pelamar baru.</p>
              </div>
            ) : hasApplied ? (
              <div>
                <div style={{ color: 'var(--color-primary)', display: 'flex', justifyContent: 'center', marginBottom: '8px' }}><CheckCircle2 size={32} /></div>
                <h3 style={{ color: 'var(--color-primary)', marginBottom: '8px' }}>Sudah Dilamar</h3>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '14px' }}>Menunggu respons dari pembuat tugas.</p>
                <button onClick={() => {
                  const app = task.applications.find(a => a.applicantId === currentUser?.id);
                  setForm({ message: app.message, bidPrice: app.bidPrice });
                  setIsNegotiating(app.bidPrice != task.budget);
                  setShowApplyModal(true);
                }} className="btn btn-outline" style={{ width: '100%', marginTop: '16px' }}>
                  Edit Lamaran
                </button>
                <button onClick={() => setShowDeleteAppModal(true)} className="btn btn-outline" style={{ width: '100%', marginTop: '8px', color: '#dc2626', borderColor: '#dc2626' }}>
                  Batalkan Lamaran
                </button>
              </div>
            ) : (
              <>
                <button onClick={() => {
                  setForm({ message: "", bidPrice: task.budget });
                  setIsNegotiating(false);
                  setShowApplyModal(true);
                }} className="btn btn-primary" style={{ width: '100%', padding: '16px', fontSize: '16px', marginBottom: '16px' }}>
                  <FileText size={18} style={{ marginRight: '8px', display: 'inline-block', verticalAlign: 'middle' }} />
                  Lamar Tugas Ini
                </button>
                <div style={{ color: 'var(--color-text-muted)', fontSize: '12px' }}>
                  Diposting pada {postedDate} • {task.applications?.length || 0} Pelamar
                </div>
              </>
            )}
          </div>

          <div className="poster-card">
            <h3>Tentang Pembuat Tugas</h3>
            <div className="poster-info">
              <Link to={isOwner ? "/profile" : `/profile/${task.ownerId}`} state={!isOwner ? { initialUser: task.owner } : undefined}>
                {task.owner?.avatarUrl ? (
                  <img src={task.owner.avatarUrl} alt="Poster" style={{ display: 'block' }} />
                ) : (
                  <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--color-surface-low)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)' }}>
                    <User size={24} />
                  </div>
                )}
              </Link>
              
              <div>
                <Link to={isOwner ? "/profile" : `/profile/${task.ownerId}`} state={!isOwner ? { initialUser: task.owner } : undefined} style={{ fontWeight: '600', color: 'var(--color-text-body)', textDecoration: 'none', fontSize: '16px', display: 'block' }}>
                  {task.owner?.name} {isOwner && "(Anda)"}
                </Link>
                <div style={{ color: 'var(--color-text-muted)', fontSize: '13px', marginTop: '4px' }}>
                  {task.owner?.faculty || "Belum ada info fakultas"} {task.owner?.major ? `- ${task.owner.major}` : ""}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px', fontSize: '13px', color: 'var(--color-text-body)' }}>
                  <Star size={14} color="#f59e0b" fill="#f59e0b" />
                  <span style={{ fontWeight: '600' }}>{task.owner?.ratingAvg?.toFixed(1) || "0.0"}</span>
                  <span style={{ color: 'var(--color-text-muted)' }}>({task.owner?._count?.reviewsGot || 0} ulasan)</span>
                </div>
              </div>
            </div>

            {!isOwner && (
              <a 
                href={task.owner?.whatsapp ? `https://wa.me/${task.owner.whatsapp}` : "#"} 
                target="_blank" 
                rel="noreferrer"
                className="btn btn-outline" 
                style={{ width: '100%', justifyContent: 'center' }}
                onClick={(e) => {
                  if (!task.owner?.whatsapp) {
                    e.preventDefault();
                    alert("Pengguna ini belum mendaftarkan nomor WhatsApp.");
                  }
                }}
              >
                <MessageCircle size={18} />
                Kirim Pesan
              </a>
            )}
          </div>

        </div>
      </div>

      {/* Apply Modal */}
      {showApplyModal && (
        <div className="modal-overlay" onClick={() => setShowApplyModal(false)}>
          <div className="modal-content" style={{ maxWidth: '500px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Lamar Tugas</h2>
              <button onClick={() => setShowApplyModal(false)} className="btn-icon">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); setShowConfirmApplyModal(true); }}>
              <div className="form-group">
                <label>Pesan Singkat / Cover Letter</label>
                <textarea
                  value={form.message}
                  onChange={(e) => setForm({...form, message: e.target.value})}
                  rows="4"
                  placeholder="Ceritakan mengapa Anda cocok untuk tugas ini..."
                  required
                />
              </div>
              <div className="form-group">
                <label>Harga (Rp)</label>
                <input
                  type="number"
                  value={form.bidPrice}
                  onChange={(e) => setForm({...form, bidPrice: e.target.value})}
                  placeholder="Misal: 150000"
                  disabled={!isNegotiating}
                  style={{ background: !isNegotiating ? 'var(--color-surface-low)' : 'white' }}
                  required
                />
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '12px', fontSize: '14px', color: 'var(--color-text-body)', cursor: 'pointer', fontWeight: 'normal' }}>
                  <input 
                    type="checkbox" 
                    checked={isNegotiating}
                    onChange={(e) => setIsNegotiating(e.target.checked)}
                    style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                  />
                  Saya ingin menawar/menegosiasi harga ini
                </label>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
                <button type="button" onClick={() => setShowApplyModal(false)} className="btn btn-outline">
                  Batal
                </button>
                <button type="submit" className="btn btn-primary">
                  Kirim Lamaran
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showConfirmApplyModal && (
        <div className="modal-overlay" onClick={() => setShowConfirmApplyModal(false)}>
          <div className="modal-content" style={{ maxWidth: '400px', textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginBottom: '12px' }}>Konfirmasi Lamaran</h2>
            <p style={{ color: 'var(--color-text-body)', marginBottom: '24px' }}>
              Apakah detail lamaran dan harga penawaran sudah benar?
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
              <button onClick={() => setShowConfirmApplyModal(false)} className="btn btn-outline">
                Kembali
              </button>
              <button onClick={handleApply} className="btn btn-primary">
                Ya, Simpan
              </button>
            </div>
          </div>
        </div>
      )}

      {showDeleteAppModal && (
        <div className="modal-overlay" onClick={() => setShowDeleteAppModal(false)}>
          <div className="modal-content" style={{ maxWidth: '400px', textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ color: '#dc2626', marginBottom: '16px', display: 'flex', justifyContent: 'center' }}>
              <Trash2 size={48} />
            </div>
            <h2 style={{ marginBottom: '12px' }}>Batalkan Lamaran</h2>
            <p style={{ color: 'var(--color-text-body)', marginBottom: '24px' }}>
              Apakah Anda yakin ingin membatalkan lamaran ini? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
              <button onClick={() => setShowDeleteAppModal(false)} className="btn btn-outline">
                Kembali
              </button>
              <button onClick={handleDeleteApp} className="btn btn-primary" style={{ background: '#dc2626', borderColor: '#dc2626' }}>
                Ya, Batalkan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {showDeleteModal && (
        <div className="modal-overlay" onClick={() => setShowDeleteModal(false)}>
          <div className="modal-content" style={{ maxWidth: '400px', textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ color: '#dc2626', marginBottom: '16px', display: 'flex', justifyContent: 'center' }}>
              <Trash2 size={48} />
            </div>
            <h2 style={{ marginBottom: '12px' }}>Hapus Tugas</h2>
            <p style={{ color: 'var(--color-text-body)', marginBottom: '24px' }}>
              Apakah Anda yakin ingin menghapus tugas ini? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
              <button onClick={() => setShowDeleteModal(false)} className="btn btn-outline">
                Batal
              </button>
              <button onClick={confirmDeleteTask} className="btn btn-primary" style={{ background: '#dc2626', borderColor: '#dc2626' }}>
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="footer" style={{ marginTop: "60px", background: "var(--color-surface-low)" }}>
        <div className="container footer-container">
          <img src="/civitask_logo.png" alt="CIVITASK Logo" className="logo-img-small" />
          <p>© 2026 CIVITASK. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default TaskDetail;