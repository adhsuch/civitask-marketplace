import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../services/api";

function TaskDetail() {
  const { id } = useParams();

  const [task, setTask] = useState(null);
  const [form, setForm] = useState({
    message: "",
    bidPrice: "",
  });
  const [message, setMessage] = useState("");

  const fetchTask = async () => {
    const res = await api.get(`/tasks/${id}`);
    setTask(res.data.task);
  };

  useEffect(() => {
    fetchTask();
  }, [id]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleApply = async (e) => {
    e.preventDefault();

    try {
      await api.post(`/tasks/${id}/apply`, form);
      setMessage("Apply success");
      fetchTask();
    } catch (error) {
      setMessage(error.response?.data?.message || "Apply failed");
    }
  };

  const handleAccept = async (applicationId) => {
    try {
      await api.patch(`/applications/${applicationId}/accept`);
      setMessage("Application accepted");
      fetchTask();
    } catch (error) {
      setMessage(error.response?.data?.message || "Accept failed");
    }
  };

  const handleComplete = async () => {
    try {
      await api.patch(`/tasks/${id}/complete`);
      setMessage("Task completed");
      fetchTask();
    } catch (error) {
      setMessage(error.response?.data?.message || "Complete failed");
    }
  };

  const [reviewForm, setReviewForm] = useState({
    rating: "",
    comment: "",
  });

  const handleReviewChange = (e) => {
    setReviewForm({
      ...reviewForm,
      [e.target.name]: e.target.value,
    });
  };

  const handleReview = async (e) => {
    e.preventDefault();

    try {
      await api.post(`/reviews/tasks/${id}`, reviewForm);
      setMessage("Review submitted");
      fetchTask();
    } catch (error) {
      setMessage(error.response?.data?.message || "Review failed");
    }
  };

  if (!task) return <p>Loading...</p>;

  return (
    <div className="page">
      <div className="nav">
        <Link to="/marketplace">Marketplace</Link>
        <Link to="/dashboard">Dashboard</Link>
        <Link to="/profile">Profile</Link>
      </div>

      <div className="card">
        <h1>{task.title}</h1>
        <p>{task.description}</p>
        <p>Category: {task.category?.name}</p>
        <p>Budget: Rp{task.budget}</p>
        <p>
          Status: <span className="badge">{task.status}</span>
        </p>
        <p>Owner: {task.owner?.name}</p>

        {task.status === "IN_PROGRESS" && (
          <button onClick={handleComplete}>Complete Task</button>
        )}

        {task.status === "COMPLETED" && (
          <div>
            <h2>Give Review</h2>

            <form onSubmit={handleReview}>
              <input
                name="rating"
                type="number"
                min="1"
                max="5"
                placeholder="Rating 1-5"
                value={reviewForm.rating}
                onChange={handleReviewChange}
              />

              <textarea
                name="comment"
                placeholder="Write your review"
                value={reviewForm.comment}
                onChange={handleReviewChange}
              />

              <button type="submit">Submit Review</button>
            </form>
          </div>
        )}

        <p>{message}</p>
      </div>

      <div className="card">
        <h2>Apply to this task</h2>

        <form onSubmit={handleApply}>
          <textarea
            name="message"
            placeholder="Write your application message"
            value={form.message}
            onChange={handleChange}
          />

          <input
            name="bidPrice"
            type="number"
            placeholder="Your bid price"
            value={form.bidPrice}
            onChange={handleChange}
          />

          <button type="submit">Apply</button>
        </form>
      </div>

      <h2>Applications</h2>

      {task.applications?.length === 0 ? (
        <p>No applications yet.</p>
      ) : (
        task.applications.map((application) => (
          <div className="card" key={application.id}>
          <p>Applicant: {application.applicant?.name}</p>
            <p>Message: {application.message}</p>
            <p>Bid: Rp{application.bidPrice}</p>
            <p>
              Status: <span className="badge">{application.status}</span>
            </p>

            {task.status === "OPEN" && application.status === "PENDING" && (
              <button onClick={() => handleAccept(application.id)}>
                Accept Application
              </button>
            )}
          </div>
        ))
      )}
    </div>
  );
}

export default TaskDetail;