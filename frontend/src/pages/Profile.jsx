
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  UserRound,
  GraduationCap,
  BookOpen,
  Plus,
  X,
  Save
} from "lucide-react";

import API from "../services/api";
import "./Profile.css";

function Profile() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    college: "",
    department: "",
    bio: "",
    skillsOffered: [],
    skillsWanted: [],
  });

  const [offeredInput, setOfferedInput] = useState("");
  const [wantedInput, setWantedInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await API.get("/users/profile");
        setFormData(response.data.user);
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/login");
          return;
        }

        setError("Unable to load your profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const addSkill = (type) => {
    const input = type === "offered" ? offeredInput : wantedInput;
    const field = type === "offered" ? "skillsOffered" : "skillsWanted";
    const skill = input.trim();

    if (!skill) return;

    if (formData[field].some(
      item => item.toLowerCase() === skill.toLowerCase()
    )) {
      setError("This skill has already been added.");
      return;
    }

    setError("");
    setFormData({
      ...formData,
      [field]: [...formData[field], skill],
    });

    if (type === "offered") setOfferedInput("");
    else setWantedInput("");
  };

  const removeSkill = (type, skill) => {
    const field = type === "offered" ? "skillsOffered" : "skillsWanted";

    setFormData({
      ...formData,
      [field]: formData[field].filter(item => item !== skill),
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      setSaving(true);

      const response = await API.put("/users/profile", {
        name: formData.name,
        college: formData.college,
        department: formData.department,
        bio: formData.bio,
        skillsOffered: formData.skillsOffered,
        skillsWanted: formData.skillsWanted,
      });

      setFormData(response.data.user);
      setMessage("Profile updated successfully!");
      localStorage.setItem(
        "user",
        JSON.stringify(response.data.user)
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="profile-loading">Loading your profile...</div>;
  }

  return (
    <div className="profile-page">
      <header className="profile-header">
        <button
          className="back-button"
          onClick={() => navigate("/dashboard")}
        >
          <ArrowLeft size={18} /> Dashboard
        </button>

        <div>
          <span>ACCOUNT / PROFILE</span>
          <h1>My Profile</h1>
          <p>Manage your personal information and skills.</p>
        </div>
      </header>

      <form className="profile-form" onSubmit={handleSubmit}>
        <section className="profile-card">
          <div className="profile-card-heading">
            <div className="profile-section-icon">
              <UserRound size={21} />
            </div>
            <div>
              <h2>Personal Information</h2>
              <p>Tell the community a little about yourself.</p>
            </div>
          </div>

          <div className="profile-grid">
            <div className="profile-field">
              <label>Full Name</label>
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="profile-field">
              <label>Email Address</label>
              <input
                type="email"
                value={formData.email}
                readOnly
              />
            </div>

            <div className="profile-field">
              <label>College Name</label>
              <input
                name="college"
                value={formData.college}
                onChange={handleChange}
                required
              />
            </div>

            <div className="profile-field">
              <label>Department</label>
              <input
                name="department"
                value={formData.department}
                onChange={handleChange}
                required
              />
            </div>

            <div className="profile-field full-width">
              <label>About Me</label>
              <textarea
                name="bio"
                rows="4"
                maxLength="300"
                placeholder="Introduce yourself to other students..."
                value={formData.bio}
                onChange={handleChange}
              />
              <small>{formData.bio.length}/300 characters</small>
            </div>
          </div>
        </section>

        <section className="profile-card">
          <div className="profile-card-heading">
            <div className="profile-section-icon">
              <GraduationCap size={21} />
            </div>
            <div>
              <h2>My Skills</h2>
              <p>Share what you know and what you want to learn.</p>
            </div>
          </div>

          <div className="skill-editor">
            <h3>Skills I Can Teach</h3>
            <p>Add skills that you can help other students learn.</p>

            <div className="skill-input-row">
              <input
                value={offeredInput}
                onChange={e => setOfferedInput(e.target.value)}
                placeholder="e.g. Python, Excel, UI Design"
                onKeyDown={e => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addSkill("offered");
                  }
                }}
              />
              <button
                type="button"
                onClick={() => addSkill("offered")}
              >
                <Plus size={18} /> Add
              </button>
            </div>

            <div className="skill-chips">
              {formData.skillsOffered.map(skill => (
                <span className="skill-chip" key={skill}>
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill("offered", skill)}
                    aria-label={`Remove ${skill}`}
                  >
                    <X size={14} />
                  </button>
                </span>
              ))}
              {formData.skillsOffered.length === 0 && (
                <small>No teaching skills added yet.</small>
              )}
            </div>
          </div>

          <div className="skill-editor wanted-editor">
            <h3>Skills I Want to Learn</h3>
            <p>Add the skills you are interested in learning.</p>

            <div className="skill-input-row">
              <input
                value={wantedInput}
                onChange={e => setWantedInput(e.target.value)}
                placeholder="e.g. React, MongoDB, Figma"
                onKeyDown={e => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addSkill("wanted");
                  }
                }}
              />
              <button
                type="button"
                onClick={() => addSkill("wanted")}
              >
                <Plus size={18} /> Add
              </button>
            </div>

            <div className="skill-chips">
              {formData.skillsWanted.map(skill => (
                <span className="skill-chip wanted-chip" key={skill}>
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill("wanted", skill)}
                    aria-label={`Remove ${skill}`}
                  >
                    <X size={14} />
                  </button>
                </span>
              ))}
              {formData.skillsWanted.length === 0 && (
                <small>No learning interests added yet.</small>
              )}
            </div>
          </div>
        </section>

        {(message || error) && (
          <p className={error ? "profile-error" : "profile-success"}>
            {error || message}
          </p>
        )}

        <div className="profile-save-row">
          <button
            type="button"
            className="cancel-button"
            onClick={() => navigate("/dashboard")}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="save-button"
            disabled={saving}
          >
            <Save size={17} />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default Profile;
