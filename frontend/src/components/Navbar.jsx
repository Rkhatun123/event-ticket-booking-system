
import { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { logoutUser } from "../services/authService";
import "../styles/Navbar.css";

function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();

  const [isLoggedIn, setIsLoggedIn] = useState(
    Boolean(localStorage.getItem("token"))
  );

  useEffect(() => {
    setIsLoggedIn(Boolean(localStorage.getItem("token")));
  }, [location.pathname]);

  const handleLogout = () => {
    logoutUser();
    setIsLoggedIn(false);
    navigate("/");
  };

  if (!isLoggedIn) return null;

  return (
    <nav className="navbar">
      <NavLink to="/dashboard" className="navbar-brand">
        Event<span>Ease</span>
      </NavLink>

      <div className="navbar-links">
        <NavLink to="/dashboard">Explore Events</NavLink>
        <NavLink to="/my-bookings">My Bookings</NavLink>
        <NavLink to="/admin">Admin</NavLink>

        <button onClick={handleLogout}>Logout</button>
      </div>
    </nav>
  );
}

export default Navbar;
