import { useState } from "react";

export default function Login({ onLoginSuccess }) {
  const [email, setEmail] = useState("test@test.com");
  const [password, setPassword] = useState("testtest");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email.trim() === "test@test.com" && password === "testtest") {
      setError("");
      onLoginSuccess({ email: email.trim(), role: "ADMIN" });
    } else {
      setError("Invalid credentials. Use test@test.com and testtest.");
    }
  };

  return (
    <div className="login-shell">
      <div className="panel login-box">
        <h1>SkyTrack Airport Control</h1>
        <p className="muted">
          Sign in to switch airports, inspect arrivals and departures, and manage flights or aircraft.
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="stack-form">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            required
            className="input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            required
            className="input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button type="submit" className="btn btn-primary">
            Sign In
          </button>
        </form>

        <p className="muted center-text">
          Demo login: <strong>test@test.com</strong> / <strong>testtest</strong>
        </p>
      </div>
    </div>
  );
}