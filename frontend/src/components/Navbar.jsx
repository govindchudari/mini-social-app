import { Link, useNavigate } from "react-router-dom";
import { Home, User, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="logo">socially<span>.</span></Link>

      <div className="nav-links">
        <Link to="/"><Home size={19} /> Feed</Link>
        <Link to="/profile"><User size={19} /> Profile</Link>
      </div>

      <div className="nav-user">
        <span>{user?.username}</span>
        <button className="icon-button" onClick={handleLogout}>
          <LogOut size={19} />
        </button>
      </div>
    </nav>
  );
}

export default Navbar;