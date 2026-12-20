
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { LockKeyhole, ArrowLeft, CheckCircle, LoaderCircle } from "lucide-react";
import API from "../services/api";
import "./ResetPassword.css";

function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await API.post(
        `/auth/reset-password/${token}`,
        { password }
      );

      setSuccess(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to reset password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="reset-page">
      <div className="reset-card">

        <Link to="/login" className="reset-back">
          <ArrowLeft size={17} />
          Back to Login
        </Link>

        <div className="reset-icon">
          {success ? (
            <CheckCircle size={29} />
          ) : (
            <LockKeyhole size={29} />
          )}
        </div>

        {!success ? (
          <>
            <h1>Create New Password</h1>

            <p className="reset-description">
              Choose a strong new password for your
              SkillBridge account.
            </p>

            <form onSubmit={handleSubmit}>

              <div className="reset-form-group">
                <label htmlFor="new-password">
                  New Password
                </label>

                <input
                  id="new-password"
                  type="password"
                  placeholder="Enter new password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={6}
                  required
                />
              </div>

              <div className="reset-form-group">
                <label htmlFor="confirm-password">
                  Confirm New Password
                </label>

                <input
                  id="confirm-password"
                  type="password"
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  minLength={6}
                  required
                />
              </div>

              <p className="reset-hint">
                Password must contain at least 6 characters.
              </p>

              {error && (
                <p className="reset-error">{error}</p>
              )}

              <button
                type="submit"
                className="reset-submit"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <LoaderCircle
                      size={18}
                      className="reset-spinner"
                    />
                    Updating Password...
                  </>
                ) : (
                  "Reset Password"
                )}
              </button>

            </form>
          </>
        ) : (
          <div className="reset-success">
            <h1>Password Updated!</h1>

            <p>
              Your SkillBridge password has been
              successfully changed.
            </p>

            <button
              className="reset-submit"
              onClick={() => navigate("/login")}
            >
              Continue to Login
            </button>
          </div>
        )}

        {!success && (
          <div className="reset-footer">
            Remember your password?{" "}
            <Link to="/login">Login here</Link>
          </div>
        )}

      </div>
    </div>
  );
}

export default ResetPassword;
