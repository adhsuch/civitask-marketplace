import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [myTasks, setMyTasks] = useState([]);
  const [myApplications, setMyApplications] = useState([]);

  const fetchDashboard = async () => {
    const statsRes = await api.get("/dashboard/stats");
    const tasksRes = await api.get("/dashboard/my-tasks");
    const appsRes = await api.get("/dashboard/my-applications");

    setStats(statsRes.data.stats);
    setMyTasks(tasksRes.data.tasks);
    setMyApplications(appsRes.data.applications);
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  return (
    <div className="page">
      <h1>Dashboard CIVITASK</h1>

      <div className="nav">
        <Link to="/marketplace">Marketplace</Link>
        <Link to="/tasks/create">Create Task</Link>
        <Link to="/profile">Profile</Link>
      </div>

      <div className="card">
        <h2>Stats</h2>

        {stats && (
          <div>
            <p>Created Tasks: {stats.createdTasks}</p>
            <p>Applications Sent: {stats.applicationsSent}</p>
            <p>Completed Tasks: {stats.completedTasks}</p>
            <p>Accepted Applications: {stats.acceptedApplications}</p>
            <p>Rating Average: {stats.ratingAvg}</p>
          </div>
        )}
      </div>

      <h2>My Tasks</h2>

      {myTasks.map((task) => (
        <div className="card" key={task.id}>
          <h3>{task.title}</h3>
          <p>
            Status: <span className="badge">{task.status}</span>
          </p>
          <p>Applications: {task.applications.length}</p>
          <Link to={`/tasks/${task.id}`}>View Detail</Link>
        </div>
      ))}

      <h2>My Applications</h2>

      {myApplications.map((application) => (
        <div className="card" key={application.id}>
          <h3>{application.task.title}</h3>
          <p>
            Status: <span className="badge">{application.status}</span>
          </p>
          <p>Task Owner: {application.task.owner.name}</p>
          <Link to={`/tasks/${application.task.id}`}>View Task</Link>
        </div>
      ))}
    </div>
  );
}

export default Dashboard;