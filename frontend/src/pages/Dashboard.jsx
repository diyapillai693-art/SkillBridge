
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  UserRound,
  Search,
  RefreshCw,
  Send,
  BookOpen,
  GraduationCap,
  LogOut,
  Bell,
  ArrowRight,
  Users,
  Sparkles,
  Code,
  Palette,
  Inbox,
  Clock3
} from "lucide-react";

import API from "../services/api";
import "./Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [matches, setMatches] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState("");

  const storedUser = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  const currentUserId = storedUser?.id || storedUser?._id;

  const firstName =
    profile?.name?.split(" ")[0] ||
    storedUser?.name?.split(" ")[0] ||
    "Student";

  // FETCH DASHBOARD DATA
  const loadDashboard = useCallback(async () => {
    if (!localStorage.getItem("token")) {
      localStorage.removeItem("user");
      navigate("/login");
      return;
    }

    try {
      setLoading(true);
      setDashboardError("");

      const results = await Promise.allSettled([
        API.get("/users/profile"),
        API.get("/discover/matches"),
        API.get("/requests")
      ]);

      // HANDLE EXPIRED AUTHENTICATION
      const unauthorized = results.some(
        result =>
          result.status === "rejected" &&
          result.reason?.response?.status === 401
      );

      if (unauthorized) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
        return;
      }

      let hasError = false;

      // STUDENT PROFILE
      if (results[0].status === "fulfilled") {
        setProfile(results[0].value.data.user);
      } else {
        hasError = true;
      }

      // MUTUAL MATCHES
      if (results[1].status === "fulfilled") {
        setMatches(results[1].value.data.matches || []);
      } else {
        hasError = true;
      }

      // EXCHANGE REQUESTS
      if (results[2].status === "fulfilled") {
        setRequests(results[2].value.data.requests || []);
      } else {
        hasError = true;
      }

      if (hasError) {
        setDashboardError(
          "Some dashboard information could not be loaded. Please refresh."
        );
      }

    } catch (error) {
      console.error("Dashboard loading error:", error);

      setDashboardError(
        "Unable to load dashboard information."
      );

    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  // REQUEST STATISTICS
  const sentRequests = requests.filter(request => {
    const senderId = request.sender?._id || request.sender;

    return String(senderId) === String(currentUserId);
  });

  const acceptedRequests = requests.filter(
    request => request.status === "Accepted"
  );

  // RECENT ACTIVITY
  const recentRequests = requests.slice(0, 3);

  const getPartner = (request) => {
    const senderId = request.sender?._id || request.sender;

    return String(senderId) === String(currentUserId)
      ? request.receiver
      : request.sender;
  };

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short"
    });
  };

  return (
    <div className="dashboard-layout">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="sidebar-brand">
          <div className="brand-icon">
            <GraduationCap size={25} />
          </div>

          <div>
            <h2>SkillBridge</h2>
            <span>Learn. Share. Grow.</span>
          </div>
        </div>

        <div className="sidebar-menu">

          <p className="menu-label">MENU</p>

          <button className="menu-item active">
            <LayoutDashboard size={19} />
            Dashboard
          </button>

          <button
            className="menu-item"
            onClick={() => navigate("/profile")}
          >
            <UserRound size={19} />
            My Profile
          </button>

          <button
            className="menu-item"
            onClick={() => navigate("/discover")}
          >
            <Search size={19} />
            Discover Students
          </button>

          <button
            className="menu-item"
            onClick={() => navigate("/matches")}
          >
            <Users size={19} />
            My Matches
          </button>

          <button
            className="menu-item"
            onClick={() => navigate("/requests")}
          >
            <Inbox size={19} />
            My Requests
          </button>

          <p className="menu-label second-label">ACCOUNT</p>

          <button
            className="menu-item"
            onClick={handleLogout}
          >
            <LogOut size={19} />
            Logout
          </button>

        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-help-icon">
            <BookOpen size={21} />
          </div>

          <h4>Keep Learning!</h4>

          <p>
            Every skill shared creates a new opportunity.
          </p>
        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="dashboard-main">

        {/* TOPBAR */}
        <header className="dashboard-topbar">

          <div>
            <span className="breadcrumb">
              Pages / Dashboard
            </span>

            <h2>Dashboard</h2>
          </div>

          <div className="topbar-right">

            <button
              className="notification-btn"
              aria-label="Open exchange requests"
              title="Open exchange requests"
              onClick={() => navigate("/requests")}
            >
              <Bell size={20} />
            </button>

            <div className="topbar-profile">

              <div className="profile-avatar">
                {firstName.charAt(0).toUpperCase()}
              </div>

              <div>
                <h4>
                  {profile?.name || storedUser?.name || "Student"}
                </h4>

                <span>Student</span>
              </div>

            </div>

          </div>

        </header>

        {/* DASHBOARD ERROR */}
        {dashboardError && (
          <div className="dashboard-alert">
            {dashboardError}

            <button onClick={loadDashboard}>
              Retry
            </button>
          </div>
        )}

        {/* WELCOME SECTION */}
        <section className="welcome-banner">

          <div className="welcome-content">

            <span className="welcome-tag">
              <Sparkles size={14} />
              YOUR LEARNING SPACE
            </span>

            <h1>Welcome back, {firstName}!</h1>

            <p>
              Ready to share what you know and learn something new?
              Your next skill exchange starts here.
            </p>

            <button
              className="welcome-btn"
              onClick={() => navigate("/discover")}
            >
              Explore Community
              <ArrowRight size={17} />
            </button>

          </div>

          <div className="welcome-illustration">
            <img
              src="/images/hero-artwork.png"
              alt="Students collaborating and sharing skills"
            />
          </div>

        </section>

        {/* STATISTICS */}
        <section className="stats-grid">

          <div className="stat-card">

            <div className="stat-icon purple">
              <BookOpen size={22} />
            </div>

            <div>
              <span>Skills Offered</span>
              <h2>
                {loading ? "—" : profile?.skillsOffered?.length || 0}
              </h2>
              <small>Skills you can teach</small>
            </div>

          </div>

          <div className="stat-card">

            <div className="stat-icon blue">
              <GraduationCap size={22} />
            </div>

            <div>
              <span>Skills Wanted</span>
              <h2>
                {loading ? "—" : profile?.skillsWanted?.length || 0}
              </h2>
              <small>Skills you want to learn</small>
            </div>

          </div>

          <div className="stat-card">

            <div className="stat-icon pink">
              <Send size={22} />
            </div>

            <div>
              <span>Requests Sent</span>
              <h2>
                {loading ? "—" : sentRequests.length}
              </h2>
              <small>Your learning requests</small>
            </div>

          </div>

          <div className="stat-card">

            <div className="stat-icon green">
              <Users size={22} />
            </div>

            <div>
              <span>Connections</span>
              <h2>
                {loading ? "—" : acceptedRequests.length}
              </h2>
              <small>Accepted exchanges</small>
            </div>

          </div>

        </section>

        {/* DASHBOARD PANELS */}
        <section className="dashboard-sections">

          {/* MY SKILLS */}
          <div className="dashboard-panel">

            <div className="panel-heading">

              <div>
                <h3>My Skills</h3>
                <p>Your knowledge is your strength.</p>
              </div>

              <button
                className="text-action"
                onClick={() => navigate("/profile")}
              >
                Manage
                <ArrowRight size={15} />
              </button>

            </div>

            {/* SKILLS OFFERED */}
            <div className="skills-preview">

              <div className="skill-preview-icon">
                <Code size={21} />
              </div>

              <div>
                <h4>Skills You Can Teach</h4>

                {loading ? (
                  <p>Loading skills...</p>
                ) : profile?.skillsOffered?.length ? (

                  <div className="dashboard-skill-tags">
                    {profile.skillsOffered.map(skill => (
                      <span key={skill}>{skill}</span>
                    ))}
                  </div>

                ) : (
                  <p>Add skills to help other students.</p>
                )}

              </div>

            </div>

            {/* SKILLS WANTED */}
            <div className="skills-preview">

              <div className="skill-preview-icon second">
                <Palette size={21} />
              </div>

              <div>
                <h4>Skills You Want to Learn</h4>

                {loading ? (
                  <p>Loading skills...</p>
                ) : profile?.skillsWanted?.length ? (

                  <div className="dashboard-skill-tags wanted">
                    {profile.skillsWanted.map(skill => (
                      <span key={skill}>{skill}</span>
                    ))}
                  </div>

                ) : (
                  <p>Discover new areas of interest.</p>
                )}

              </div>

            </div>

          </div>

          {/* QUICK ACTIONS AND RECENT ACTIVITY */}
          <div className="dashboard-panel quick-panel">

            <div className="panel-heading">

              <div>
                <h3>Quick Actions</h3>
                <p>Make the most of SkillBridge.</p>
              </div>

              <button
                className="dashboard-mini-refresh"
                onClick={loadDashboard}
                disabled={loading}
                aria-label="Refresh dashboard"
                title="Refresh dashboard"
              >
                <RefreshCw size={16} />
              </button>

            </div>

            <button
              className="quick-action"
              onClick={() => navigate("/discover")}
            >

              <div className="quick-icon">
                <Search size={20} />
              </div>

              <div>
                <h4>Discover Students</h4>
                <p>Find students with matching interests.</p>
              </div>

              <ArrowRight size={18} />

            </button>

            <button
              className="quick-action"
              onClick={() => navigate("/matches")}
            >

              <div className="quick-icon">
                <Users size={20} />
              </div>

              <div>
                <h4>My Matches</h4>
                <p>
                  {loading
                    ? "Loading matches..."
                    : `${matches.length} mutual matches found.`}
                </p>
              </div>

              <ArrowRight size={18} />

            </button>

            <button
              className="quick-action"
              onClick={() => navigate("/requests")}
            >

              <div className="quick-icon">
                <RefreshCw size={20} />
              </div>

              <div>
                <h4>Exchange Requests</h4>
                <p>Manage your learning connections.</p>
              </div>

              <ArrowRight size={18} />

            </button>

            {/* RECENT ACTIVITY */}
            <div className="dashboard-recent">

              <div className="dashboard-recent-heading">
                <h4>Recent Activity</h4>

                <button onClick={() => navigate("/requests")}>
                  View all
                </button>
              </div>

              {loading ? (

                <p className="dashboard-recent-empty">
                  Loading recent activity...
                </p>

              ) : recentRequests.length === 0 ? (

                <p className="dashboard-recent-empty">
                  No exchange activity yet. Start by connecting with
                  another student.
                </p>

              ) : (

                <div className="dashboard-recent-list">

                  {recentRequests.map(request => {
                    const partner = getPartner(request);
                    const isSent = String(
                      request.sender?._id || request.sender
                    ) === String(currentUserId);

                    return (
                      <div
                        className="dashboard-recent-item"
                        key={request._id}
                      >

                        <div className="dashboard-recent-icon">
                          <Clock3 size={17} />
                        </div>

                        <div className="dashboard-recent-details">

                          <strong>
                            {partner?.name || "Student"}
                          </strong>

                          <span>
                            {isSent ? "Request sent" : "Request received"}
                            {" · "}
                            {formatDate(request.createdAt)}
                          </span>

                        </div>

                        <span
                          className={`dashboard-request-status ${String(
                            request.status
                          ).toLowerCase()}`}
                        >
                          {request.status}
                        </span>

                      </div>
                    );
                  })}

                </div>

              )}

            </div>

          </div>

        </section>

        {/* FOOTER */}
        <footer className="dashboard-footer">

          <p>
            © 2026 SkillBridge. Learn together. Grow together.
          </p>

          <span>Built for student collaboration</span>

        </footer>

      </main>

    </div>
  );
}

export default Dashboard;
