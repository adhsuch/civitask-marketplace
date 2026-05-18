import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function Profile() {
  const savedUser = JSON.parse(localStorage.getItem("user"));

  const [user, setUser] = useState(null);
  const [form, setForm] = useState({
    name: "",
    bio: "",
    skills: "",
    avatarUrl: "",
  });

  const fetchProfile = async () => {
    const res = await api.get(`/users/${savedUser.id}`);
    setUser(res.data.user);

    setForm({
      name: res.data.user.name || "",
      bio: res.data.user.bio || "",
      skills: res.data.user.skills || "",
      avatarUrl: res.data.user.avatarUrl || "",
    });
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    await api.put("/users/me/profile", form);
    fetchProfile();
  };

  if (!user) return <p>Loading...</p>;

  return (
    <div>
      <h1>Profile</h1>

      <Link to="/marketplace">Back to Marketplace</Link>

      <hr />

      <p>Name: {user.name}</p>
      <p>Email: {user.email}</p>
      <p>Bio: {user.bio}</p>
      <p>Skills: {user.skills}</p>
      <p>Rating: {user.ratingAvg}</p>

      <hr />

      <h2>Edit Profile</h2>

      <form onSubmit={handleSubmit}>
        <input name="name" value={form.name} onChange={handleChange} />
        <br />

        <textarea name="bio" value={form.bio} onChange={handleChange} />
        <br />

        <input name="skills" value={form.skills} onChange={handleChange} />
        <br />

        <input name="avatarUrl" value={form.avatarUrl} onChange={handleChange} />
        <br />

        <button type="submit">Update Profile</button>
      </form>

      <hr />

      <h2>Reviews</h2>

      {user.reviewsGot?.length === 0 ? (
        <p>No reviews yet.</p>
      ) : (
        user.reviewsGot.map((review) => (
          <div key={review.id}>
            <p>Rating: {review.rating}</p>
            <p>Comment: {review.comment}</p>
            <p>From: {review.reviewer?.name}</p>
            <hr />
          </div>
        ))
      )}
    </div>
  );
}

export default Profile;