
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Inbox,
  Send,
  CheckCircle2,
  XCircle,
  Clock3,
  RefreshCw,
  GraduationCap
} from "lucide-react";

import API from "../services/api";
import "./MyRequests.css";

function MyRequests() {
  const navigate = useNavigate();

  const [requests, setRequests] = useState([]);
  const [activeTab, setActiveTab] = useState("received");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");

  const currentUser = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  const currentUserId = currentUser?.id || currentUser?._id;

  const fetchRequests = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      if (!localStorage.getItem("token") || !currentUserId) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
        return;
      }

      const response = await API.get("/requests");
      setRequests(response.data.requests || []);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
        return;
      }

      setError(
        err.response?.data?.message ||
        "Unable to load requests. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [navigate, currentUserId]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const isSentByMe = (request) => {
    const senderId = request.sender?._id || request.sender;
    return String(senderId) === String(currentUserId);
  };

  const receivedRequests = requests.filter(
    request => !isSentByMe(request)
  );

  const sentRequests = requests.filter(isSentByMe);

  const visibleRequests =
    activeTab === "received"
      ? receivedRequests
      : sentRequests;

  const handleStatusUpdate = async (requestId, status) => {
    try {
      setUpdatingId(requestId);
      setError("");
      setActionMessage("");

      const response = await API.patch(
        `/requests/${requestId}/status`,
        { status }
      );

      setRequests(previousRequests =>
        previousRequests.map(request =>
          request._id === requestId
            ? response.data.request
            : request
        )
      );

      setActionMessage(
        `Request ${status.toLowerCase()} successfully.`
      );
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
        return;
      }

      setError(
        err.response?.data?.message ||
        "Unable to update this request."
      );

      // Refresh in case the request was updated elsewhere.
      if (err.response?.status === 409) {
        fetchRequests();
      }
    } finally {
      setUpdatingId("");
    }
  };

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  const getPartner = (request) => {
    return isSentByMe(request)
      ? request.receiver
      : request.sender;
  };

  const getStatusClass = (status) => {
    return String(status || "").toLowerCase();
  };

  return (
    <div className="requests-page">

      <header className="requests-header">

        <button
          className="requests-back-btn"
          onClick={() => navigate("/dashboard")}
        >
          <ArrowLeft size={18} />
          Dashboard
        </button>

        <span className="requests-eyebrow">
          YOUR ACTIVITY / EXCHANGE REQUESTS
        </span>

        <h1>My Requests</h1>

        <p>
          Manage your learning connections and skill exchange requests.
        </p>

      </header>

      <section className="requests-summary">

        <div className="requests-summary-item">
          <div className="requests-summary-icon">
            <Inbox size={21} />
          </div>
          <div>
            <strong>{receivedRequests.length}</strong>
            <span>Received</span>
          </div>
        </div>

        <div className="requests-summary-item">
          <div className="requests-summary-icon">
            <Send size={21} />
          </div>
          <div>
            <strong>{sentRequests.length}</strong>
            <span>Sent</span>
          </div>
        </div>

        <div className="requests-summary-item">
          <div className="requests-summary-icon accepted-icon">
            <CheckCircle2 size={21} />
          </div>
          <div>
            <strong>
              {requests.filter(
                request => request.status === "Accepted"
              ).length}
            </strong>
            <span>Accepted</span>
          </div>
        </div>

      </section>

      <section className="requests-content">

        <div className="requests-title-row">
          <div>
            <h2>Exchange Activity</h2>
            <p>Keep track of your learning partnerships.</p>
          </div>

          <button
            className="requests-refresh-btn"
            onClick={fetchRequests}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        <div className="requests-tabs">

          <button
            className={activeTab === "received" ? "active" : ""}
            onClick={() => setActiveTab("received")}
          >
            <Inbox size={17} />
            Received
            <span>{receivedRequests.length}</span>
          </button>

          <button
            className={activeTab === "sent" ? "active" : ""}
            onClick={() => setActiveTab("sent")}
          >
            <Send size={17} />
            Sent
            <span>{sentRequests.length}</span>
          </button>

        </div>

        {actionMessage && (
          <div className="requests-success">
            <CheckCircle2 size={17} />
            {actionMessage}
          </div>
        )}

        {error && (
          <div className="requests-error">
            {error}
          </div>
        )}

        {loading ? (

          <div className="requests-empty">
            <RefreshCw size={25} className="requests-loading-icon" />
            <p>Loading your requests...</p>
          </div>

        ) : visibleRequests.length === 0 ? (

          <div className="requests-empty">

            <div className="requests-empty-icon">
              {activeTab === "received" ? (
                <Inbox size={32} />
              ) : (
                <Send size={32} />
              )}
            </div>

            <h3>
              No {activeTab} requests yet
            </h3>

            <p>
              {activeTab === "received"
                ? "When another student sends you an exchange request, it will appear here."
                : "Requests you send to other students will appear here."}
            </p>

            <button
              onClick={() => navigate("/discover")}
              className="requests-discover-btn"
            >
              Discover Students
            </button>

          </div>

        ) : (

          <div className="requests-list">

            {visibleRequests.map(request => {
              const partner = getPartner(request);
              const isIncoming = !isSentByMe(request);
              const isPending = request.status === "Pending";

              return (
                <article
                  className="request-card"
                  key={request._id}
                >

                  <div className="request-card-header">

                    <div className="request-student">
                      <div className="request-avatar">
                        {partner?.name?.charAt(0).toUpperCase() || "S"}
                      </div>

                      <div>
                        <h3>{partner?.name || "Student"}</h3>
                        <span>{partner?.department || "Department not specified"}</span>
                      </div>
                    </div>

                    <span
                      className={`request-status ${getStatusClass(request.status)}`}
                    >
                      {request.status === "Accepted" && <CheckCircle2 size={14} />}
                      {request.status === "Rejected" && <XCircle size={14} />}
                      {request.status === "Pending" && <Clock3 size={14} />}
                      {request.status}
                    </span>

                  </div>

                  <div className="request-college">
                    <GraduationCap size={16} />
                    {partner?.college || "College not specified"}
                  </div>

                  <div className="request-skill-section">
                    <h4>
                      {isIncoming
                        ? "Skills they will teach you"
                        : "Skills you offered to teach"}
                    </h4>

                    <div className="request-skill-list">
                      {(request.skillsIWillTeach || []).map(skill => (
                        <span key={skill}>{skill}</span>
                      ))}
                    </div>
                  </div>

                  <div className="request-skill-section">
                    <h4>
                      {isIncoming
                        ? "Skills they want to learn from you"
                        : "Skills you want to learn"}
                    </h4>

                    <div className="request-skill-list wanted">
                      {(request.skillsIWantToLearn || []).map(skill => (
                        <span key={skill}>{skill}</span>
                      ))}
                    </div>
                  </div>

                  {request.message && (
                    <div className="request-message">
                      <strong>Message</strong>
                      <p>{request.message}</p>
                    </div>
                  )}

                  <div className="request-card-footer">
                    <span>
                      {formatDate(request.createdAt)}
                    </span>

                    {isIncoming && isPending && (
                      <div className="request-actions">

                        <button
                          className="request-reject-btn"
                          disabled={updatingId === request._id}
                          onClick={() =>
                            handleStatusUpdate(request._id, "Rejected")
                          }
                        >
                          Reject
                        </button>

                        <button
                          className="request-accept-btn"
                          disabled={updatingId === request._id}
                          onClick={() =>
                            handleStatusUpdate(request._id, "Accepted")
                          }
                        >
                          {updatingId === request._id
                            ? "Updating..."
                            : "Accept"}
                        </button>

                      </div>
                    )}
                  </div>

                </article>
              );
            })}

          </div>

        )}

      </section>

    </div>
  );
}

export default MyRequests;
