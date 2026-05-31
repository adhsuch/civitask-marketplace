import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import { User, CheckCircle2, Briefcase, Star, Plus, Clock, Banknote } from "lucide-react";

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [myTasks, setMyTasks] = useState([]);
  const [myApplications, setMyApplications] = useState([]);
  const [activeTab, setActiveTab] = useState("posted"); // "posted" or "applied"
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  const userStr = localStorage.getItem("user");
  const currentUser = userStr ? JSON.parse(userStr) : null;

  const fetchDashboard = async () => {
    try {
      const statsRes = await api.get("/dashboard/stats");
      const tasksRes = await api.get("/dashboard/my-tasks");
      const appsRes = await api.get("/dashboard/my-applications");

      setStats(statsRes.data.stats);
      setMyTasks(tasksRes.data.tasks);
      setMyApplications(appsRes.data.applications);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: 'var(--color-surface)' }}>
      <p style={{ color: 'var(--color-text-muted)' }}>Memuat dasbor...</p>
    </div>
  );

  // Compile deadlines for right widget
  const deadlines = [];
  myTasks.forEach(t => {
    if (t.status === "OPEN" || t.status === "IN_PROGRESS") {
      deadlines.push({
        id: `task-${t.id}`,
        title: t.title,
        date: new Date(t.deadline),
        role: "Sebagai Pembuat Tugas",
        link: `/tasks/${t.id}`
      });
    }
  });
  myApplications.forEach(a => {
    if (a.status === "ACCEPTED" && a.task.status === "IN_PROGRESS") {
      deadlines.push({
        id: `app-${a.id}`,
        title: a.task.title,
        date: new Date(a.task.deadline),
        role: "Sedang Mengerjakan",
        link: `/tasks/${a.task.id}`
      });
    }
  });
  deadlines.sort((a, b) => a.date - b.date);

  const renderDateBox = (dateObj) => {
    const isUrgent = (dateObj - new Date()) / (1000 * 60 * 60 * 24) <= 3; // <= 3 days
    return (
      <div className={`deadline-date ${isUrgent ? 'urgent' : ''}`}>
        <span>{dateObj.getDate()}</span>
        <span>{dateObj.toLocaleString('id-ID', { month: 'short' }).toUpperCase()}</span>
      </div>
    );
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
              <button onClick={handleLogout} className="dropdown-item text-danger">Keluar</button>
            </div>
          </div>
        </div>
      </nav>

      <div className="dashboard-layout">
        {/* Header */}
        <div className="dashboard-header">
          <div>
            <h1 style={{ fontSize: '32px', color: 'var(--color-secondary)', marginBottom: '8px' }}>Dasbor Saya</h1>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '16px' }}>Selamat datang, {currentUser?.name}. Berikut adalah ringkasan aktivitas Anda.</p>
          </div>
          <Link to="/tasks/create" className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
            <Plus size={18} /> Buat Tugas Baru
          </Link>
        </div>

        {/* Stats */}
        <div className="dashboard-stats-grid">
          <div className="stat-card">
            <div className="stat-info">
              <span className="stat-title">Tugas Diselesaikan</span>
              <span className="stat-value">{stats?.completedTasks || 0}</span>
            </div>
            <div className="stat-icon" style={{ background: '#e0e7ff', color: '#4f46e5' }}>
              <CheckCircle2 size={28} />
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-info">
              <span className="stat-title">Pekerjaan Aktif</span>
              <span className="stat-value">{stats?.acceptedApplications || 0}</span>
            </div>
            <div className="stat-icon" style={{ background: '#e0f2fe', color: '#0284c7' }}>
              <Briefcase size={24} />
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-info">
              <span className="stat-title">Rating Rata-Rata</span>
              <span className="stat-value">{stats?.ratingAvg?.toFixed(1) || "0.0"}</span>
            </div>
            <div className="stat-icon" style={{ background: '#fef3c7', color: '#d97706' }}>
              <Star size={24} fill="#d97706" />
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="dashboard-content-grid">
          <div>
            <div className="dashboard-tabs">
              <button 
                className={`dashboard-tab ${activeTab === 'posted' ? 'active' : ''}`}
                onClick={() => setActiveTab('posted')}
              >
                Postingan Saya
              </button>
              <button 
                className={`dashboard-tab ${activeTab === 'applied' ? 'active' : ''}`}
                onClick={() => setActiveTab('applied')}
              >
                Pekerjaan Saya
              </button>
            </div>

            <div className="dashboard-tab-content">
              {activeTab === 'posted' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {myTasks.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '40px', background: 'white', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-outline)' }}>
                      <p style={{ color: 'var(--color-text-muted)' }}>Anda belum memposting tugas apa pun.</p>
                    </div>
                  ) : (
                    myTasks.map(task => {
                      const dateObj = new Date(task.deadline);
                      const dateStr = isNaN(dateObj) ? "Ditentukan nanti" : dateObj.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
                      
                      let taskStatusText = "Terbuka";
                      let taskStatusBg = "#e0f2fe";
                      let taskStatusColor = "#0284c7";
                      
                      if (task.status === "IN_PROGRESS") {
                        taskStatusText = "Sedang Berjalan";
                        taskStatusBg = "#fef3c7";
                        taskStatusColor = "#d97706";
                      } else if (task.status === "COMPLETED") {
                        taskStatusText = "Selesai";
                        taskStatusBg = "#dcfce7";
                        taskStatusColor = "#16a34a";
                      }

                      return (
                        <div key={task.id} className="task-card" style={{ marginBottom: 0 }}>
                          <div className="task-card-top" style={{ justifyContent: 'space-between' }}>
                            <div style={{ display: 'flex', gap: '8px' }}>
                              <span className="task-badge-blue">{task.category?.name || "Lainnya"}</span>
                              <span className="task-badge-gray">{task.locationType || "Remote"}</span>
                            </div>
                            <span className="task-badge-gray" style={{ background: '#e0f2fe', color: '#0284c7', fontSize: '14px', fontWeight: '600' }}>
                              Rp {task.budget.toLocaleString('id-ID')}
                            </span>
                          </div>
                          <div className="task-card-main">
                            <h3 style={{ fontSize: '18px', color: 'var(--color-secondary)', marginBottom: '8px' }}>{task.title}</h3>
                            <p style={{ color: 'var(--color-text-body)', fontSize: '14px', marginBottom: '16px', display: '-webkit-box', WebkitLineClamp: '2', WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                              {task.description}
                            </p>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px dashed var(--color-outline)', paddingTop: '16px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-text-muted)', fontSize: '12px' }}>
                                <Clock size={14} /> Tenggat: {dateStr}
                              </div>
                              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                <Link to={`/tasks/${task.id}`} className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '12px' }}>
                                  Edit / Lihat
                                </Link>
                                <Link to={`/tasks/${task.id}`} className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '12px', background: 'var(--color-surface-low)', color: 'var(--color-text-body)', border: 'none' }}>
                                  Pelamar ({task.applications?.length || 0})
                                </Link>
                                <span style={{ background: taskStatusBg, color: taskStatusColor, padding: '6px 12px', borderRadius: 'var(--radius-md)', fontSize: '12px', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                  {task.status === "COMPLETED" ? <CheckCircle2 size={14}/> : null} {taskStatusText}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      )
                    })
                  )}
                </div>
              )}

              {activeTab === 'applied' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {myApplications.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '40px', background: 'white', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-outline)' }}>
                      <p style={{ color: 'var(--color-text-muted)' }}>Anda belum melamar pekerjaan apa pun.</p>
                    </div>
                  ) : (
                    myApplications.map(app => {
                      const task = app.task;
                      const dateObj = new Date(task.deadline);
                      const dateStr = isNaN(dateObj) ? "Ditentukan nanti" : dateObj.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
                      
                      let statusText = "Menunggu";
                      let statusBg = "#fef3c7";
                      let statusColor = "#d97706";
                      
                      if (app.status === "ACCEPTED") {
                        if (task.status === "COMPLETED") {
                          statusText = "Selesai";
                          statusBg = "#dcfce7";
                          statusColor = "#16a34a";
                        } else {
                          statusText = "Sedang Berjalan";
                          statusBg = "#e0f2fe";
                          statusColor = "#0284c7";
                        }
                      } else if (app.status === "REJECTED") {
                        statusText = "Ditolak";
                        statusBg = "#fee2e2";
                        statusColor = "#dc2626";
                      }

                      return (
                        <div key={app.id} className="task-card" style={{ marginBottom: 0 }}>
                          <div className="task-card-top" style={{ justifyContent: 'space-between' }}>
                            <div style={{ display: 'flex', gap: '8px' }}>
                              <span className="task-badge-blue">{task?.category?.name || "Lainnya"}</span>
                              <span className="task-badge-gray">{task?.locationType || "Remote"}</span>
                            </div>
                            <span className="task-badge-gray" style={{ background: '#e0f2fe', color: '#0284c7', fontSize: '14px', fontWeight: '600' }}>
                              Rp {(task?.budget || 0).toLocaleString('id-ID')}
                            </span>
                          </div>
                          <div className="task-card-main">
                            <h3 style={{ fontSize: '18px', color: 'var(--color-secondary)', marginBottom: '8px' }}>{task?.title}</h3>
                            <p style={{ color: 'var(--color-text-body)', fontSize: '14px', marginBottom: '16px', display: '-webkit-box', WebkitLineClamp: '2', WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                              Penawaran Anda: <strong>Rp {app.bidPrice.toLocaleString('id-ID')}</strong><br/>
                              "{app.message}"
                            </p>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px dashed var(--color-outline)', paddingTop: '16px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-text-muted)', fontSize: '12px' }}>
                                <Clock size={14} /> Tenggat: {dateStr}
                              </div>
                              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                <Link to={`/tasks/${task?.id}`} className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '12px' }}>
                                  Lihat Detail
                                </Link>
                                <span style={{ background: statusBg, color: statusColor, padding: '6px 12px', borderRadius: 'var(--radius-md)', fontSize: '12px', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                  {app.status === "ACCEPTED" ? <CheckCircle2 size={14}/> : null} {statusText}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      )
                    })
                  )}
                </div>
              )}
            </div>
          </div>

          <div>
            <div className="deadline-widget">
              <h3><Clock size={20} color="var(--color-primary)" /> Tenggat Mendekat</h3>
              {deadlines.length === 0 ? (
                <p style={{ color: 'var(--color-text-muted)', fontSize: '14px', marginTop: '16px' }}>Tidak ada tugas mendesak.</p>
              ) : (
                <div style={{ marginTop: '16px' }}>
                  {deadlines.slice(0, 5).map(d => (
                    <Link to={d.link} key={d.id} className="deadline-item" style={{ textDecoration: 'none' }}>
                      {renderDateBox(d.date)}
                      <div className="deadline-info">
                        <h4 style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', maxWidth: '200px' }}>{d.title}</h4>
                        <p>{d.role}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="footer" style={{ marginTop: "40px", background: "var(--color-surface-low)" }}>
        <div className="container footer-container">
          <img src="/civitask_logo.png" alt="CIVITASK Logo" className="logo-img-small" />
          <p>© 2026 CIVITASK. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default Dashboard;