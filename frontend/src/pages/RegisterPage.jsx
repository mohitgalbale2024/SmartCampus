import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ApiError } from "../api/client";
import useAuth from "../context/useAuth";

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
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
      await register({ name, email, password });
      navigate("/", { replace: true });
    } catch (error) {
      if (error instanceof ApiError && error.errors.length > 0) {
        setFieldErrors(
          Object.fromEntries(error.errors.map(({ field, message }) => [field, message]))
        );
      } else {
        setErrorMessage(
          error.message || "We couldn't create your account. Please try again."
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="auth-layout" aria-labelledby="register-title">
      <div className="auth-intro">
        <span className="eyebrow">JOIN YOUR CAMPUS COMMUNITY</span>
        <h1 id="register-title">Make lost things found.</h1>
        <p>
          Create an account to report a missing item or help a classmate get
          something important back.
        </p>
        <div className="intro-note">
          <span aria-hidden="true">✦</span>
          <span>Every small act of help matters.</span>
        </div>
      </div>

      <div className="auth-card">
        <h2>Create your account</h2>
        <p className="card-description">
          It only takes a moment to get started.
        </p>

        {errorMessage && (
          <div className="form-alert" role="alert">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <label className="form-field">
            <span>Full name</span>
            <input
              type="text"
              name="name"
              autoComplete="name"
              maxLength={100}
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={fieldErrors.name ? "register-name-error" : undefined}
            />
            {fieldErrors.name && (
              <span className="field-error" id="register-name-error">
                {fieldErrors.name}
              </span>
            )}
          </label>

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
              aria-describedby={
                fieldErrors.email ? "register-email-error" : undefined
              }
            />
            {fieldErrors.email && (
              <span className="field-error" id="register-email-error">
                {fieldErrors.email}
              </span>
            )}
          </label>

          <label className="form-field">
            <span>Password</span>
            <input
              type="password"
              name="password"
              autoComplete="new-password"
              minLength={8}
              maxLength={72}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={
                fieldErrors.password ? "register-password-error" : undefined
              }
            />
            <span className="field-hint">Use 8 to 72 UTF-8 bytes.</span>
            {fieldErrors.password && (
              <span className="field-error" id="register-password-error">
                {fieldErrors.password}
              </span>
            )}
          </label>

          <button className="primary-button" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </section>
  );
};

export default RegisterPage;
