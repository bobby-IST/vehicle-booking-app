import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const nav = useNavigate();
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand"><span className="brand-mark">D</span>DriveEasy</Link>
        <nav className="nav-links">
          <NavLink to="/" end>Vehicles</NavLink>
          {user && <NavLink to="/my-bookings">My bookings</NavLink>}
          {isAdmin && (
            <>
              <span className="nav-sep" />
              <NavLink to="/admin/vehicles">Manage vehicles</NavLink>
              <NavLink to="/admin/bookings">All bookings</NavLink>
              <NavLink to="/admin/users">Users</NavLink>
            </>
          )}
        </nav>
        <div className="nav-user">
          {user ? (
            <>
              <span className="who">{user.name}<em>{user.role}</em></span>
              <button className="btn btn-ghost" onClick={() => { logout(); nav('/'); }}>Log out</button>
            </>
          ) : (
            <>
              <Link className="btn btn-ghost" to="/login">Log in</Link>
              <Link className="btn btn-primary" to="/register">Sign up</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
