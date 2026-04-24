import React, { useState, useRef } from "react";
import { useAppContext } from "../context/AppContext";
import "./AuthModal.css";

export default function AuthModal({ mode, onClose, onSwitchMode }) {
  const { login, register } = useAppContext();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const passRef = useRef(null);

  const isLogin = mode === "login";

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    const email = emailRef.current?.value?.trim() || "";
    const pass = passRef.current?.value || "";
    const name = nameRef.current?.value?.trim() || "";

    if (!email || !pass) {
      setError("Please fill in all fields.");
      return;
    }
    if (!email.includes("@")) {
      setError("Please enter a valid email.");
      return;
    }
    if (pass.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (!isLogin && !name) {
      setError("Please enter your name.");
      return;
    }

    setLoading(true);
    const err = isLogin ? login(email, pass) : register(name, email, pass);
    setLoading(false);

    if (err) {
      setError(err);
      return;
    }
    onClose();
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="auth-modal">
        <button className="auth-close" onClick={onClose}>
          ✕
        </button>

        <h2 className="auth-title">
          {isLogin ? "Welcome back" : "Join LibraSphere"}
        </h2>
        <p className="auth-sub">
          {isLogin
            ? "Sign in to add and manage books."
            : "Create your account to start sharing books."}
        </p>

        <form onSubmit={handleSubmit} className="auth-form-fields" noValidate>
          {!isLogin && (
            <div className="auth-group">
              <label htmlFor="a-name">Name</label>
              <input
                ref={nameRef}
                id="a-name"
                type="text"
                placeholder="Your name"
                autoFocus={!isLogin}
              />
            </div>
          )}

          <div className="auth-group">
            <label htmlFor="a-email">Email</label>
            <input
              ref={emailRef}
              id="a-email"
              type="email"
              placeholder="you@example.com"
              autoFocus={isLogin}
            />
          </div>

          <div className="auth-group">
            <label htmlFor="a-pass">Password</label>
            <input
              ref={passRef}
              id="a-pass"
              type="password"
              placeholder="••••••••"
            />
          </div>

          {error && <p className="auth-error">{error}</p>}

          <div className="auth-actions">
            <button
              type="submit"
              className="btn-primary auth-submit"
              disabled={loading}
            >
              {loading
                ? "Please wait…"
                : isLogin
                  ? "Sign In"
                  : "Create Account"}
            </button>
            <button type="button" className="btn-outline" onClick={onClose}>
              Cancel
            </button>
          </div>
        </form>

        <p className="auth-switch">
          {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
          <button
            className="auth-switch-btn"
            onClick={() => onSwitchMode(isLogin ? "register" : "login")}
          >
            {isLogin ? "Sign up" : "Sign in"}
          </button>
        </p>
      </div>
    </div>
  );
}
