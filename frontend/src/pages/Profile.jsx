import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";

function Profile() {
  const { user } = useAuth();

  return (
    <>
      <Navbar />

      <main className="profile-page card">
        <div className="profile-avatar">
          {user?.username?.charAt(0).toUpperCase()}
        </div>

        <h1>{user?.username}</h1>
        <p>{user?.email}</p>

        <Link to="/">Back to Feed</Link>
      </main>
    </>
  );
}

export default Profile;