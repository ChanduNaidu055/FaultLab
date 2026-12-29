import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Zap } from 'lucide-react';
import './Navbar.css';

export default function Navbar() {
  const navigate = useNavigate();
  useLocation(); // Re-reads auth state on route changes
  const user = JSON.parse(localStorage.getItem('faultlab_user') || 'null');

  const handleLogout = () => {
    localStorage.removeItem('faultlab_token');
    localStorage.removeItem('faultlab_user');
    navigate('/');
  };

  return (
    <header className="navbar">
      <Link to="/" className="navbar-brand">
        <Zap size={20} color="#38bdf8" />
        <span>FaultLab</span>
      </Link>
      <nav className="navbar-actions">
        {user ? (
          <>
            <span className="navbar-user">Hi, {user.name}</span>
            <button className="navbar-btn" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <Link to="/login" className="navbar-btn">Sign In</Link>
        )}
      </nav>
    </header>
  );
}
