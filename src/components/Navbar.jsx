import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { useReadingList } from "../context/ReadingListContext";
import AuthModal from "./AuthModal";
import "./Navbar.css";

export default function Navbar() {
  const { user, logout, dark, setDark, favorites } = useAppContext();
  const { totalBooks } = useReadingList();
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const openLogin = () => {
    setAuthMode("login");
    setShowAuth(true);
  };

  return (
    <>
      <nav className="navbar">
        <div className="navbar-inner">
          <div className="navbar-logo" onClick={() => navigate("/")}>
            <span className="logo-icon">📚</span>
            LibraSphere
          </div>

          <div className="navbar-links">
            <NavLink
              to="/"
              className={({ isActive }) =>
                "nav-link" + (isActive ? " active" : "")
              }
            >
              Browse
            </NavLink>

            <NavLink
              to="/favorites"
              className={({ isActive }) =>
                "nav-link" + (isActive ? " active" : "")
              }
            >
              Favorites
              {favorites.length > 0 && (
                <span className="fav-badge">{favorites.length}</span>
              )}
            </NavLink>

            {user && (
              <NavLink
                to="/reading-list"
                className={({ isActive }) =>
                  "nav-link" + (isActive ? " active" : "")
                }
              >
                My Books
                {totalBooks > 0 && (
                  <span className="fav-badge">{totalBooks}</span>
                )}
              </NavLink>
            )}

            {user && (
              <NavLink
                to="/add"
                className={({ isActive }) =>
                  "nav-link" + (isActive ? " active" : "")
                }
              >
                Add Book
              </NavLink>
            )}
          </div>

          <div className="navbar-right">
            <button
              className="btn-icon"
              onClick={() => setDark((d) => !d)}
              title="Toggle theme"
            >
              {dark ? "☀️" : "🌙"}
            </button>

            {user ? (
              <div
                className="user-chip"
                onClick={logout}
                title="Click to sign out"
              >
                <div className="avatar">{user.name[0].toUpperCase()}</div>
                <span className="user-name">{user.name}</span>
                <span className="logout-icon">⏻</span>
              </div>
            ) : (
              <button className="navbar-signin" onClick={openLogin}>
                Sign In
              </button>
            )}

            <button
              className="hamburger btn-icon"
              onClick={() => setMenuOpen((o) => !o)}
            >
              {menuOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="mobile-menu">
            <NavLink
              to="/"
              onClick={() => setMenuOpen(false)}
              className="mobile-link"
            >
              Browse
            </NavLink>

            <NavLink
              to="/favorites"
              onClick={() => setMenuOpen(false)}
              className="mobile-link"
            >
              Favorites {favorites.length > 0 && `(${favorites.length})`}
            </NavLink>

            {user && (
              <NavLink
                to="/reading-list"
                onClick={() => setMenuOpen(false)}
                className="mobile-link"
              >
                My Books {totalBooks > 0 && `(${totalBooks})`}
              </NavLink>
            )}

            {user && (
              <NavLink
                to="/add"
                onClick={() => setMenuOpen(false)}
                className="mobile-link"
              >
                Add Book
              </NavLink>
            )}

            {!user && (
              <button
                className="mobile-link"
                onClick={() => {
                  openLogin();
                  setMenuOpen(false);
                }}
              >
                Sign In
              </button>
            )}

            {user && (
              <button
                className="mobile-link danger"
                onClick={() => {
                  logout();
                  setMenuOpen(false);
                }}
              >
                Sign Out ({user.name})
              </button>
            )}
          </div>
        )}
      </nav>

      {showAuth && (
        <AuthModal
          mode={authMode}
          onClose={() => setShowAuth(false)}
          onSwitchMode={(m) => setAuthMode(m)}
        />
      )}
    </>
  );
}
