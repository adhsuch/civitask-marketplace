import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../services/api";

function CreateTask() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    title: "",
    description: "",
    budget: "",
    deadline: "",
    categoryId: "",
  });

  const [message, setMessage] = useState("");

  const fetchCategories = async () => {
    try {
      const res = await api.get("/categories");
      console.log("Categories response:", res.data);
      setCategories(res.data.categories);
    } catch (error) {
      console.log("Fetch categories error:", error);
      setMessage("Failed to load categories");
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

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await api.post("/tasks", form);
      navigate("/marketplace");
    } catch (error) {
      setMessage(error.response?.data?.message || "Create task failed");
    }
  };

  return (
    <div className="page">
      <h1>Create Task</h1>
      <p>Buat task baru agar mahasiswa lain bisa apply.</p>

      <div className="card">
        <form onSubmit={handleSubmit}>
          <input
            name="title"
            placeholder="Task title"
            value={form.title}
            onChange={handleChange}
          />

          <textarea
            name="description"
            placeholder="Task description"
            value={form.description}
            onChange={handleChange}
          />

          <input
            name="budget"
            type="number"
            placeholder="Budget"
            value={form.budget}
            onChange={handleChange}
          />

          <input
            name="deadline"
            type="date"
            value={form.deadline}
            onChange={handleChange}
          />

          <select name="categoryId" value={form.categoryId} onChange={handleChange}>
            <option value="">Select category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <button type="submit">Create Task</button>
        </form>

        <p>{message}</p>
      </div>

      <Link to="/marketplace">Back to Marketplace</Link>
    </div>
  );
}

export default CreateTask;