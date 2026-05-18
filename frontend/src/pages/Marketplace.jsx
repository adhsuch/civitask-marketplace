import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

function Marketplace() {
  const [tasks, setTasks] = useState([]);

  const fetchTasks = async () => {
    try {
      const res = await api.get("/tasks");
      setTasks(res.data.tasks);
    } catch (error) {
      console.log(error);
    }
  };

  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  <button onClick={handleLogout}>Logout</button>

  return (
    <div className="page">
      <h1>Marketplace CIVITASK</h1>
      <p>Temukan task yang bisa kamu bantu atau buat task baru.</p>

      <div className="nav">
        <Link to="/tasks/create">Create Task</Link>
        <Link to="/dashboard">Dashboard</Link>
        <Link to="/profile">Profile</Link>
        <button onClick={handleLogout}>Logout</button>
      </div>

      <hr />

      {tasks.length === 0 ? (
        <p>No tasks available.</p>
      ) : (
        tasks.map((task) => (
          <div className="card" key={task.id}>
            <h3>{task.title}</h3>
            <p>{task.description}</p>
            <p>Category: {task.category?.name}</p>
            <p>Budget: Rp{task.budget}</p>
            <p>
              Status: <span className="badge">{task.status}</span>
            </p>
            <p>Owner: {task.owner?.name}</p>

            <Link to={`/tasks/${task.id}`}>View Detail</Link>
          </div>
        ))
      )}
    </div>
  );
}

export default Marketplace;