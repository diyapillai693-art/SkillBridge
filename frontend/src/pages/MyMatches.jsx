
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  RefreshCw,
  Users,
  GraduationCap,
  BookOpen,
  Search,
  Sparkles,
  Send,
  X
} from "lucide-react";

import API from "../services/api";
import "./MyMatches.css";

function MyMatches() {
  const navigate = useNavigate();

  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Exchange request states
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [requestError, setRequestError] = useState("");
  const [requestSuccess, setRequestSuccess] = useState("");

  // FETCH MUTUAL MATCHES
  const fetchMatches = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/discover/matches");

      setMatches(response.data.matches || []);

    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
        return;
      }

      setError(
        err.response?.data?.message ||
        "Unable to load your matches. Please try again."
      );

    } finally {
      setLoading(false);
    }
  }, [navigate]);

  // LOAD MATCHES WHEN PAGE OPENS
  useEffect(() => {
    fetchMatches();
  }, [fetchMatches]);

  // SEND EXCHANGE REQUEST
  const handleSendRequest = async (e) => {
    e.preventDefault();

    if (!selectedMatch || sending) return;

    try {
      setSending(true);
      setRequestError("");
      setRequestSuccess("");

      const response = await API.post("/requests", {
        receiverId: selectedMatch._id,

        // Skills you will teach the other student
        skillsIWillTeach: selectedMatch.youCanTeachThem || [],

        // Skills you want to learn from the other student
        skillsIWantToLearn: selectedMatch.theyCanTeachYou || [],

        message: message.trim()
      });

      setRequestSuccess(
        response.data.message ||
        "Exchange request sent successfully."
      );

      // Close modal after successful submission
      setSelectedMatch(null);
      setMessage("");

    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
        return;
      }

      setRequestError(
        err.response?.data?.message ||
        "Unable to send your request. Please try again."
      );

    } finally {
      setSending(false);
    }
  };

  return (
    <div className="matches-page">

      {/* PAGE HEADER */}
      <header className="matches-header">

        <button
          className="matches-back-btn"
          onClick={() => navigate("/dashboard")}
        >
          <ArrowLeft size={18} />
          Dashboard
        </button>

        <span className="matches-eyebrow">
          EXPLORE / YOUR CONNECTIONS
        </span>

        <h1>My Matches</h1>

        <p>
          Discover students who can teach you while learning
          something from you.
        </p>

      </header>

      {/* MATCHES OVERVIEW */}
      <section className="matches-overview">

        <div className="matches-overview-icon">
          <Sparkles size={25} />
        </div>

        <div>
          <h2>Skill Exchange Partners</h2>
          <p>
            Students with mutually compatible learning interests.
          </p>
        </div>

        <div className="matches-count">
          <strong>{matches.length}</strong>
          <span>Matches Found</span>
        </div>

      </section>

      {/* REQUEST SUCCESS MESSAGE */}
      {requestSuccess && (
        <div className="match-request-success">

          <div>{requestSuccess}</div>

          <button onClick={() => navigate("/requests")}>
            View My Requests
          </button>

        </div>
      )}

      {/* SECTION HEADING */}
      <div className="matches-section-heading">

        <div>
          <h2>Suggested Learning Partners</h2>
          <p>Find someone to learn and grow with.</p>
        </div>

        <button
          className="matches-refresh-btn"
          onClick={fetchMatches}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>

      </div>

      {/* LOADING, ERROR, EMPTY OR MATCHES */}
      {loading ? (

        <div className="matches-message">
          <RefreshCw size={25} className="loading-icon" />
          <p>Finding your learning partners...</p>
        </div>

      ) : error ? (

        <div className="matches-message">
          <h3>Something went wrong</h3>
          <p>{error}</p>

          <button onClick={fetchMatches}>
            Try Again
          </button>
        </div>

      ) : matches.length === 0 ? (

        <div className="matches-empty">

          <div className="matches-empty-icon">
            <Users size={36} />
          </div>

          <h2>No mutual matches yet</h2>

          <p>
            We couldn't find students whose offered and wanted
            skills are mutually compatible with yours.
            Complete your skill profile and explore the community
            to find learning partners.
          </p>

          <div className="matches-empty-actions">

            <button
              className="matches-primary-btn"
              onClick={() => navigate("/profile")}
            >
              Update My Skills
            </button>

            <button
              className="matches-secondary-btn"
              onClick={() => navigate("/discover")}
            >
              <Search size={17} />
              Discover Students
            </button>

          </div>

        </div>

      ) : (

        <div className="matches-grid">

          {matches.map((student) => (

            <article
              className="match-card"
              key={student._id}
            >

              {/* STUDENT DETAILS */}
              <div className="match-card-profile">

                <div className="match-avatar">
                  {student.name?.charAt(0).toUpperCase()}
                </div>

                <div>
                  <h3>{student.name}</h3>
                  <span>{student.department}</span>
                </div>

              </div>

              <div className="match-college">
                <GraduationCap size={17} />
                {student.college}
              </div>

              <p className="match-bio">
                {student.bio ||
                  "This student hasn't added a bio yet."}
              </p>

              {/* SKILLS THEY CAN TEACH */}
              <div className="match-skills-block">

                <h4>
                  <BookOpen size={16} />
                  They Can Teach You
                </h4>

                <div className="match-skill-list">

                  {student.theyCanTeachYou?.map((skill) => (
                    <span key={skill}>{skill}</span>
                  ))}

                </div>

              </div>

              {/* SKILLS YOU CAN TEACH */}
              <div className="match-skills-block match-teach-block">

                <h4>
                  <Sparkles size={16} />
                  You Can Teach Them
                </h4>

                <div className="match-skill-list">

                  {student.youCanTeachThem?.map((skill) => (
                    <span key={skill}>{skill}</span>
                  ))}

                </div>

              </div>

              {/* MATCH STATUS */}
              <div className="match-card-footer">
                <span>Mutual Skill Match</span>
                <Sparkles size={17} />
              </div>

              {/* SEND REQUEST BUTTON */}
              <button
                className="match-request-btn"
                onClick={() => {
                  setSelectedMatch(student);
                  setMessage("");
                  setRequestError("");
                  setRequestSuccess("");
                }}
              >
                <Send size={16} />
                Send Exchange Request
              </button>

            </article>

          ))}

        </div>

      )}

      {/* EXCHANGE REQUEST MODAL */}
      {selectedMatch && (
        <div className="request-modal-overlay">

          <div className="request-modal">

            <div className="request-modal-header">

              <div>
                <span>SKILL EXCHANGE</span>

                <h2>
                  Connect with {selectedMatch.name}
                </h2>

                <p>Review your proposed skill exchange.</p>
              </div>

              <button
                type="button"
                className="request-modal-close"
                onClick={() => setSelectedMatch(null)}
                disabled={sending}
              >
                <X size={20} />
              </button>

            </div>

            <form onSubmit={handleSendRequest}>

              {/* SKILLS YOU WILL TEACH */}
              <div className="request-modal-skills">

                <label>Skills you will teach</label>

                <div className="match-skill-list">

                  {selectedMatch.youCanTeachThem?.map(skill => (
                    <span key={skill}>{skill}</span>
                  ))}

                </div>

              </div>

              {/* SKILLS YOU WANT TO LEARN */}
              <div className="request-modal-skills">

                <label>Skills you want to learn</label>

                <div className="match-skill-list">

                  {selectedMatch.theyCanTeachYou?.map(skill => (
                    <span key={skill}>{skill}</span>
                  ))}

                </div>

              </div>

              {/* OPTIONAL MESSAGE */}
              <div className="request-modal-message">

                <label htmlFor="exchange-message">
                  Personal message (optional)
                </label>

                <textarea
                  id="exchange-message"
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  placeholder="Hi! I'd love to exchange skills and learn together..."
                  maxLength={300}
                  rows={4}
                />

                <small>
                  {message.length}/300 characters
                </small>

              </div>

              {/* ERROR MESSAGE */}
              {requestError && (
                <div className="match-request-error">
                  {requestError}
                </div>
              )}

              {/* MODAL ACTIONS */}
              <div className="request-modal-actions">

                <button
                  type="button"
                  className="request-modal-cancel"
                  onClick={() => setSelectedMatch(null)}
                  disabled={sending}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="request-modal-submit"
                  disabled={sending}
                >
                  <Send size={15} />

                  {sending ? "Sending..." : "Send Request"}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

      {/* BOTTOM NOTE */}
      <div className="matches-bottom-note">
        <p>
          More learning connections will appear as students
          complete their SkillBridge profiles.
        </p>
      </div>

    </div>
  );
}

export default MyMatches;
