import { useState } from "react";
import { ArrowRight, CircleDollarSign, LockKeyhole } from "lucide-react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api.js";
import { Button } from "../components/ui/button.jsx";

export default function LoginPage({ onAuthenticated, initialError, clearInitialError }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    clearInitialError();

    try {
      const path = mode === "register" ? "/auth/register" : "/auth/login";
      const result = await apiRequest(path, {
        method: "POST",
        body: JSON.stringify({ name, email, password }),
      });
      onAuthenticated(result.user);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  function changeMode(nextMode) {
    setMode(nextMode);
    setError("");
    clearInitialError();
  }

  return (
    <main className="auth-page">
      <div className="auth-mesh" />
      <section className="auth-card">
        <Link className="auth-brand" to="/" aria-label="Pennywise home">
          <span className="brand-icon">
            <CircleDollarSign size={19} />
          </span>
          <strong>
            pennywise<span className="brand-period">.</span>
          </strong>
        </Link>
        <div className="auth-heading">
          <span className="auth-icon">
            <LockKeyhole size={18} />
          </span>
          <p className="eyebrow">
            {mode === "register" ? "YOUR PRIVATE WORKSPACE" : "WELCOME BACK"}
          </p>
          <h1>{mode === "register" ? "Create your account" : "Sign in to Pennywise"}</h1>
          <p>
            {mode === "register"
              ? "Keep your groups and shared expenses in one place."
              : "Your groups are ready when you are."}
          </p>
        </div>
        {(error || initialError) && (
          <div className="alert alert-error auth-error" role="alert">
            {error || initialError}
          </div>
        )}
        <form className="auth-form" onSubmit={submit}>
          {mode === "register" && (
            <label className="auth-field">
              <span>Name</span>
              <input
                required
                autoComplete="name"
                maxLength="60"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Your name"
              />
            </label>
          )}
          <label className="auth-field">
            <span>Email address</span>
            <input
              required
              type="email"
              autoComplete="email"
              maxLength="254"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
            />
          </label>
          <label className="auth-field">
            <span>Password</span>
            <input
              required
              type="password"
              autoComplete={mode === "register" ? "new-password" : "current-password"}
              minLength="8"
              maxLength="72"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 8 characters"
            />
          </label>
          <Button type="submit" className="auth-submit" disabled={saving}>
            {saving ? "Please wait…" : mode === "register" ? "Create account" : "Sign in"}
            {!saving && <ArrowRight size={16} />}
          </Button>
        </form>
        <p className="auth-switch">
          {mode === "register" ? "Already have an account?" : "New to Pennywise?"}
          <button
            type="button"
            onClick={() => changeMode(mode === "register" ? "login" : "register")}
          >
            {mode === "register" ? "Sign in" : "Create an account"}
          </button>
        </p>
        <p className="auth-privacy">Your account is private. Groups are visible only to you.</p>
      </section>
    </main>
  );
}
