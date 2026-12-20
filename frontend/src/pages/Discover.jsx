
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  GraduationCap,
  BookOpen,
  ArrowLeft,
  UserRound,
  X
} from "lucide-react";

import API from "../services/api";
import "./Discover.css";

function Discover() {
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [skill, setSkill] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // FETCH STUDENTS
  const fetchStudents = useCallback(
    async (searchValue = "", skillValue = "") => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get("/discover/students", {
          params: {
            search: searchValue.trim(),
            skill: skillValue.trim()
          }
        });

        setStudents(response.data.students || []);

      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/login");
          return;
        }

        setError(
          err.response?.data?.message ||
          "Unable to load students. Please try again."
        );

      } finally {
        setLoading(false);
      }
    },
    [navigate]
  );

  // LOAD STUDENTS WHEN PAGE OPENS
  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  // SEARCH STUDENTS
  const handleSearch = (e) => {
    e.preventDefault();
    fetchStudents(search, skill);
  };

  // CLEAR SEARCH FILTERS
  const clearFilters = () => {
    setSearch("");
    setSkill("");
    fetchStudents("", "");
  };

  return (
    <div className="discover-page">

      {/* PAGE HEADER */}
      <header className="discover-header">

        <button
          className="discover-back"
          onClick={() => navigate("/dashboard")}
        >
          <ArrowLeft size={18} />
          Dashboard
        </button>

        <span>EXPLORE / COMMUNITY</span>

        <h1>Discover Students</h1>

        <p>
          Connect with students, exchange knowledge and learn new skills.
        </p>

      </header>

      {/* SEARCH SECTION */}
      <section className="discover-search-card">

        <form onSubmit={handleSearch}>

          <div className="discover-input">
            <Search size={19} />

            <input
              type="text"
              placeholder="Search students by name..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <div className="discover-input">
            <BookOpen size={19} />

            <input
              type="text"
              placeholder="Filter by skill (e.g. Python)"
              value={skill}
              onChange={e => setSkill(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="discover-search-btn"
            disabled={loading}
          >
            Search
          </button>

        </form>

        <button
          type="button"
          className="clear-filter"
          onClick={clearFilters}
        >
          <X size={14} />
          Clear filters
        </button>

      </section>

      {/* RESULTS HEADING */}
      <div className="discover-results-heading">

        <div>
          <h2>Students Community</h2>
          <p>Find your next learning partner.</p>
        </div>

        <span>{students.length} Students Found</span>

      </div>

      {/* STUDENT RESULTS */}
      {loading ? (

        <div className="discover-empty">
          Loading students...
        </div>

      ) : error ? (

        <div className="discover-empty">
          {error}

          <button onClick={() => fetchStudents(search, skill)}>
            Try Again
          </button>
        </div>

      ) : students.length === 0 ? (

        <div className="discover-empty">

          <div className="discover-empty-icon">
            <GraduationCap size={32} />
          </div>

          <h3>No students found</h3>

          <p>
            Try another search or invite more students to join SkillBridge.
          </p>

        </div>

      ) : (

        <div className="students-grid">

          {students.map(student => (

            <article
              className="student-card"
              key={student._id}
            >

              <div className="student-card-top">

                <div className="student-avatar">
                  {student.name?.charAt(0).toUpperCase()}
                </div>

                <div>
                  <h3>{student.name}</h3>
                  <span>{student.department}</span>
                </div>

              </div>

              <div className="student-college">
                <GraduationCap size={16} />
                {student.college}
              </div>

              <p className="student-bio">
                {student.bio || "This student hasn't added a bio yet."}
              </p>

              {/* SKILLS OFFERED */}
              <div className="student-skills">

                <h4>Can Teach</h4>

                <div className="student-skill-list">

                  {student.skillsOffered?.length ? (

                    student.skillsOffered.map(item => (
                      <span key={item}>{item}</span>
                    ))

                  ) : (

                    <small>No skills added yet.</small>

                  )}

                </div>

              </div>

              {/* SKILLS WANTED */}
              <div className="student-skills wanted-skills">

                <h4>Wants to Learn</h4>

                <div className="student-skill-list">

                  {student.skillsWanted?.length ? (

                    student.skillsWanted.map(item => (
                      <span key={item}>{item}</span>
                    ))

                  ) : (

                    <small>No learning interests added.</small>

                  )}

                </div>

              </div>

              {/* GO TO MUTUAL MATCHES */}
              <button
                className="student-connect-btn"
                onClick={() => navigate("/matches")}
              >
                <UserRound size={16} />
                View Mutual Matches
              </button>

            </article>

          ))}

        </div>

      )}

    </div>
  );
}

export default Discover;
