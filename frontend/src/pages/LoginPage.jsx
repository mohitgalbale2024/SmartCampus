import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ApiError } from "../api/client";
import useAuth from "../context/useAuth";

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFieldErrors({});
    setErrorMessage("");
    setIsSubmitting(true);

    try {
      await login({ email, password });
      const destination = location.state?.from?.pathname || "/";
      navigate(destination, { replace: true });
    } catch (error) {
      if (error instanceof ApiError && error.errors.length > 0) {
        setFieldErrors(
          Object.fromEntries(error.errors.map(({ field, message }) => [field, message]))
        );
      } else {
        setErrorMessage(
          error.message || "We couldn't sign you in. Please try again."
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="auth-layout" aria-labelledby="login-title">
      <div className="auth-intro">
        <span className="eyebrow">WELCOME BACK</span>
        <h1 id="login-title">Find what you&apos;re looking for.</h1>
        <p>
          Sign in to keep track of the things you&apos;ve lost and help return
          something to its owner.
        </p>
        <div className="intro-note">
          <span aria-hidden="true">✦</span>
          <span>Good things find their way back.</span>
        </div>
      </div>

      <div className="auth-card">
        <h2>Sign in</h2>
        <p className="card-description">Use your campus account to continue.</p>

        {errorMessage && (
          <div className="form-alert" role="alert">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <label className="form-field">
            <span>Email address</span>
            <input
              type="email"
              name="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? "login-email-error" : undefined}
            />
            {fieldErrors.email && (
              <span className="field-error" id="login-email-error">
                {fieldErrors.email}
              </span>
            )}
          </label>

          <label className="form-field">
            <span>Password</span>
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              minLength={8}
              maxLength={128}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={
                fieldErrors.password ? "login-password-error" : undefined
              }
            />
            {fieldErrors.password && (
              <span className="field-error" id="login-password-error">
                {fieldErrors.password}
              </span>
            )}
          </label>

          <button className="primary-button" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="auth-switch">
          New to SmartCampus? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </section>
  );
};

export default LoginPage;
