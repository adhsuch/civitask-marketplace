import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, User, Clock, Banknote, Calendar, CheckCircle2, ChevronDown } from "lucide-react";
import api from "../services/api";
import { getUser, clearAuthData } from "../utils/authStorage";

function Marketplace() {
  const [tasks, setTasks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterType, setFilterType] = useState(""); // OFFLINE, ONLINE, REMOTE

  const getStatusStyle = (status) => {
    switch(status) {
      case 'OPEN': return { background: '#e0f2fe', color: '#0284c7' };
      case 'IN_PROGRESS': return { background: '#fef3c7', color: '#d97706' };
      case 'COMPLETED': return { background: '#dcfce7', color: '#16a34a' };
      case 'CANCELLED': return { background: '#fee2e2', color: '#dc2626' };
      default: return { background: '#f1f5f9', color: '#64748b' };
    }
  };

  const getTimeAgo = (dateString) => {
    if (!dateString) return "Baru saja";
    const diffMins = Math.floor((new Date() - new Date(dateString)) / 1000 / 60);
    if (diffMins < 1) return "< 1 menit yang lalu";
    if (diffMins < 5) return "> 1 menit yang lalu";
    if (diffMins < 10) return "> 5 menit yang lalu";
    if (diffMins < 30) return "> 10 menit yang lalu";
    if (diffMins < 60) return "> 30 menit yang lalu";
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `> ${diffHours} jam yang lalu`;
    
    const diffDays = Math.floor(diffHours / 24);
    return `> ${diffDays} hari yang lalu`;
  };

  // Filter States
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [visibleCount, setVisibleCount] = useState(10);

  const currentUser = getUser();

  const navigate = useNavigate();

  const fetchTasks = async () => {
    setIsLoading(true);
    try {
      const res = await api.get("/tasks");
      setTasks(res.data.tasks);
      
      // Extract unique categories from tasks to build filter list dynamically if no dedicated category API
      // But we will hardcode the ones we know from DB + "Lainnya" based on user instruction
      setCategories(["Design", "Programming", "Writing", "Video Editing", "Tutoring", "Lainnya"]);
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    clearAuthData();
    navigate("/login");
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const toggleCategory = (cat) => {
    if (selectedCategories.includes(cat)) {
      setSelectedCategories(selectedCategories.filter(c => c !== cat));
    } else {
      setSelectedCategories([...selectedCategories, cat]);
    }
  };

  // Client-side filtering logic
  const filteredTasks = tasks.filter(task => {
    // Search
    if (searchTerm && !task.title.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    
    // Category
    // Assume "Lainnya" covers tasks without a matching category from the known list or null
    const knownCategories = ["Design", "Programming", "Writing", "Video Editing", "Tutoring"];
    const taskCatName = task.category?.name || "Lainnya";
    const effectiveCategory = knownCategories.includes(taskCatName) ? taskCatName : "Lainnya";
    
    if (selectedCategories.length > 0 && !selectedCategories.includes(effectiveCategory)) {
      return false;
    }

    // Price
    if (minPrice && task.budget < parseInt(minPrice)) return false;
    if (maxPrice && task.budget > parseInt(maxPrice)) return false;

    return true;
  });

  return (
    <div style={{ background: "var(--color-surface)", minHeight: "100vh" }}>
      {/* Top Navbar */}
      <nav className="app-navbar">
        <div className="app-navbar-left">
          <Link to="/">
            <img src="/civitask_logo.png" alt="CIVITASK Logo" className="nav-logo-small" />
          </Link>
          <div className="search-bar">
            <Search size={16} color="var(--color-text-muted)" />
            <input 
              type="text" 
              placeholder="Cari tugas..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div className="app-navbar-center">
          <Link to="/marketplace" className="nav-link active">Jelajahi Tugas</Link>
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
      <main className="marketplace-layout">
        {/* Sidebar Filter */}
        <aside className="sidebar-filter">
          <div className="filter-section">
            <h4>Kategori</h4>
            <div className="filter-options">
              {categories.map((cat, idx) => (
                <label key={idx} className="filter-checkbox">
                  <input 
                    type="checkbox" 
                    checked={selectedCategories.includes(cat)}
                    onChange={() => toggleCategory(cat)}
                  />
                  {cat}
                </label>
              ))}
            </div>
          </div>

          <div className="filter-section">
            <h4>Rentang Harga</h4>
            <div className="price-inputs">
              <input 
                type="number" 
                placeholder="Min" 
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
              />
              <span style={{ color: "var(--color-text-muted)" }}>-</span>
              <input 
                type="number" 
                placeholder="Max" 
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </div>
          </div>

          <div className="filter-section">
            <h4>Tingkat Kepentingan</h4>
            <div className="filter-options">
              <label className="filter-checkbox"><input type="radio" name="urgency" defaultChecked /> Kapan saja</label>
              <label className="filter-checkbox"><input type="radio" name="urgency" /> 24 Jam ke depan</label>
              <label className="filter-checkbox"><input type="radio" name="urgency" /> Minggu ini</label>
            </div>
          </div>

          <button className="btn btn-primary" style={{ width: "100%" }}>Terapkan Filter</button>
        </aside>

        {/* Task List */}
        <section className="task-list-container">
          <div className="task-list-header">
            <h2>Tugas Tersedia</h2>
            <div className="sort-dropdown">
              Sort by: <select><option>Terbaru</option><option>Harga Tertinggi</option></select>
            </div>
          </div>

          {isLoading ? (
            <div style={{ textAlign: "center", padding: "40px", color: "var(--color-text-muted)" }}>
              Memuat daftar tugas...
            </div>
          ) : filteredTasks.length === 0 ? (
            <div style={{ textAlign: "center", padding: "40px", color: "var(--color-text-muted)" }}>
              Tidak ada tugas yang sesuai dengan kriteria.
            </div>
          ) : (
            filteredTasks.slice(0, visibleCount).map((task) => {
              // Extract date snippet safely
              const dateObj = new Date(task.deadline || task.createdAt);
              const dateString = isNaN(dateObj) ? "Ditentukan nanti" : dateObj.toLocaleDateString('id-ID', { month: 'short', day: 'numeric' });

              return (
                <div className="task-card" key={task.id}>
                  <div className="task-card-top">
                    <span className="task-badge">{task.category?.name || "Lainnya"}</span>
                    <span className="task-time">
                      <Clock size={12} /> Diposting {getTimeAgo(task.createdAt)}
                    </span>
                  </div>
                  <div className="task-card-main">
                    <div className="task-info">
                      <h3>{task.title}</h3>
                      <p>{task.description}</p>
                      <div className="task-details">
                        <div className="detail-item">
                          <Banknote size={16} color="var(--color-text-muted)" /> 
                          Rp {task.budget.toLocaleString('id-ID')}
                        </div>
                        <div className="detail-item">
                          <CheckCircle2 size={16} color="var(--color-text-muted)" /> 
                          Status:
                          <span className="task-badge-gray" style={{ ...getStatusStyle(task.status), marginLeft: '4px', padding: '2px 8px', fontSize: '12px' }}>
                            {task.status}
                          </span>
                        </div>
                        <div className="detail-item">
                          <Calendar size={16} color="var(--color-text-muted)" /> 
                          Batas: {dateString}
                        </div>
                      </div>
                    </div>
                    <div>
                      <Link to={`/tasks/${task.id}`} className="btn btn-outline" style={{ whiteSpace: "nowrap" }}>
                        Lihat Detail
                      </Link>
                    </div>
                  </div>
                </div>
              )
            })
          )}
          
          {filteredTasks.length > visibleCount && (
            <div className="load-more-container">
              <button onClick={() => setVisibleCount(v => v + 10)} className="btn btn-outline" style={{ background: "white" }}>Muat Lebih Banyak Tugas</button>
            </div>
          )}
        </section>
      </main>
      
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

export default Marketplace;