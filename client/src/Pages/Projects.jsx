import React, { useEffect, useState } from "react";

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sortStatus, setSortStatus] = useState("");
  const [sortAsc, setSortAsc] = useState(true);

  const token = localStorage.getItem("token");

  const getStatusClass = (status) => {
    if (status === "completed") return "status-badge status-completed";
    if (status === "on hold") return "status-badge status-on-hold";
    return "status-badge status-active";
  };

  const fetchProjects = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("http://localhost:3001/api/projects", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || "Failed to fetch projects");
      }

      setProjects(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreateProject = async () => {
    const name = prompt("Enter project name:");
    const description = prompt("Enter project description:");
    const due_date = prompt("Enter project due date:");
    const status = prompt("Enter project status (active, completed, on hold):");


    if (!name) return;

    try {
      const response = await fetch("http://localhost:3001/api/projects", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name,
          description: description,
          due_date: due_date,
          status: status,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || "Failed to create project");
      }

      fetchProjects();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteProject = async (id) => {
    if (!window.confirm("Are you sure you want to delete this project?")) return;

    try {
      const response = await fetch(`http://localhost:3001/api/projects/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || "Failed to delete project");
      }

      fetchProjects();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <p className="loading-text">Loading projects...</p>;
  if (error) return <p className="error-text">Error: {error}</p>;

  const sortedProjects = [...projects]
  .filter(project => !sortStatus || project.status === sortStatus)
  .sort((a, b) => {
    if (a.status < b.status) return sortAsc ? -1 : 1;
    if (a.status > b.status) return sortAsc ? 1 : -1;
    return 0;
  });
  return (
    <div className="page-container">
      <h2>Projects</h2>
        <div style={{ display: 'flex', gap: 12, margin: '16px 0' }}>
          <label>
            Filter by Status:
            <select value={sortStatus} onChange={e => setSortStatus(e.target.value)} style={{ marginLeft: 8 }}>
              <option value="">All</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="on hold">On Hold</option>
            </select>
          </label>
        </div>
      <button className="primary-button" onClick={handleCreateProject}>
        + Create Project
      </button>

      {sortedProjects.length === 0 ? (
        <p className="empty-text">No projects yet. Create one to get started.</p>
      ) : (
        <div className="projects-grid">
          {sortedProjects.map((project) => (
            <div key={project.id} className="card">
              <h3>{project.name}</h3>
              <p>{project.description}</p>

              <p>
                <strong>Status:</strong>{" "}
                <span className={getStatusClass(project.status)}>
                  {project.status}
                </span>
              </p>

              <p>
                <strong>Due Date:</strong>{" "}
                {project.due_date || "No due date"}
              </p>

              <p>
                <strong>Created By:</strong>{" "}
                {project.creator_name ||
                  project.created_by_name ||
                  project.created_by ||
                  "Unknown"}
              </p>

              <button
                className="delete-button"
                onClick={() => handleDeleteProject(project.id)}
              >
                Delete Project
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Projects;