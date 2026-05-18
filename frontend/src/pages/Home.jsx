import { Link } from "react-router-dom";

function Home() {
  return (
    <div>
      <h1>CIVITASK</h1>
      <p>Platform kolaborasi task dan skill antar mahasiswa.</p>

      <Link to="/login">Login</Link>
      <br />
      <Link to="/register">Register</Link>
    </div>
  );
}

export default Home;