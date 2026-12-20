
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Mail, Send, LoaderCircle } from "lucide-react";
import API from "../services/api";
import "./ForgotPassword.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const response = await API.post("/auth/forgot-password", {
        email: email.trim()
      });

      setMessage(response.data.message);
      setSubmitted(true);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to process your request. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-page">
      <div className="forgot-card">

        <Link to="/login" className="forgot-back">
          <ArrowLeft size={17} />
          Back to Login
        </Link>

        <div className="forgot-icon">
          <Mail size={28} />
        </div>

        <h1>Forgot Password?</h1>

        <p className="forgot-description">
          No worries! Enter your registered email address
          and we'll send you a link to reset your password.
        </p>

        {!submitted ? (
          <form onSubmit={handleSubmit}>
            <label htmlFor="forgot-email">
              Email Address
            </label>

            <div className="forgot-input-wrapper">
              <Mail size={18} />

              <input
                id="forgot-email"
                type="email"
                placeholder="Enter your registered email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            {error && (
              <p className="forgot-error">{error}</p>
            )}

            <button
              type="submit"
              className="forgot-submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <LoaderCircle className="forgot-spinner" size={18} />
                  Sending...
                </>
              ) : (
                <>
                  <Send size={17} />
                  Send Reset Link
                </>
              )}
            </button>
          </form>
        ) : (
          <div className="forgot-success">
            <div className="forgot-success-icon">
              <Mail size={25} />
            </div>

            <h3>Check Your Email</h3>

            <p>{message}</p>

            <p className="forgot-email-display">
              {email}
            </p>

            <button
              className="forgot-submit"
              onClick={() => {
                setSubmitted(false);
                setMessage("");
                setError("");
              }}
            >
              Try Another Email
            </button>
          </div>
        )}

        <div className="forgot-footer">
          Remember your password?{" "}
          <Link to="/login">Login here</Link>
        </div>

      </div>
    </div>
  );
}

export default ForgotPassword;
