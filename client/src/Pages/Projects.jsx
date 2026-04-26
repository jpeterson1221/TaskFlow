import React, { useEffect, useState } from "react";

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch projects
  const fetchProjects = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch("http://localhost:3001/api/projects", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch projects");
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
  }, []);

  // Create project from UI
  const handleCreateProject = async () => {
    const name = prompt("Enter project name:");
    if (!name) return;

    try {
      const token = localStorage.getItem("token");

      const response = await fetch("http://localhost:3001/api/projects", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name,
          description: "Created from UI",
          status: "active",
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Failed to create project");
      }

      // Refresh projects after creation
      fetchProjects();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div>Loading projects...</div>;
  if (error) return <div style={{ color: "red" }}>Error: {error}</div>;

  return (
    <div>
      <h2>Projects</h2>

      {/* Create Project Button */}
      <button
        onClick={handleCreateProject}
        style={{
          marginBottom: "20px",
          padding: "10px",
          backgroundColor: "#1e90ff",
          color: "white",
          border: "none",
          borderRadius: "5px",
          cursor: "pointer",
        }}
      >
        + Create Project
      </button>

      {/* Project List */}
      {projects.length === 0 ? (
        <p>No projects found.</p>
      ) : (
        <div>
          {projects.map((project) => (
            <div
              key={project.id}
              style={{
                border: "1px solid #555",
                borderRadius: "8px",
                padding: "16px",
                marginBottom: "12px",
                textAlign: "left",
              }}
            >
              <h3>{project.name}</h3>
              <p>{project.description}</p>
              <p>
                <strong>Status:</strong> {project.status}
              </p>
              <p>
                <strong>Due Date:</strong>{" "}
                {project.due_date || "No due date"}
              </p>
              <p>
                <strong>Created By:</strong>{" "}
                {project.creator_name || project.created_by}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Projects;