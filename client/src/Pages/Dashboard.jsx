import React, { useEffect, useState } from "react";

const Dashboard = () => {
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [projectsRes, tasksRes] = await Promise.all([
          fetch("http://localhost:3001/api/projects", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch("http://localhost:3001/api/tasks", {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        const projectsData = await projectsRes.json();
        const tasksData = await tasksRes.json();

        if (!projectsRes.ok) {
          throw new Error(projectsData.message || "Failed to fetch projects");
        }

        if (!tasksRes.ok) {
          throw new Error(tasksData.message || "Failed to fetch tasks");
        }

        setProjects(projectsData);
        setTasks(tasksData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [token]);

  const totalProjects = projects.length;
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((task) => task.status === "completed").length;
  const activeTasks = tasks.filter((task) => task.status !== "completed").length; 
  const highPriorityTasks = tasks.filter((task) => task.priority === "high").length;

  if (loading) return <div>Loading dashboard...</div>;
  if (error) return <div style={{ color: "red" }}>Error: {error}</div>;

  return (
    <div>
      <h2>Dashboard</h2>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "16px",
          marginTop: "20px",
          marginBottom: "30px",
        }}
      >
        <div style={cardStyle}>
          <h3>Total Projects</h3>
          <p style={statStyle}>{totalProjects}</p>
        </div>

        <div style={cardStyle}>
          <h3>Total Tasks</h3>
          <p style={statStyle}>{totalTasks}</p>
        </div>

        <div style={cardStyle}>
          <h3>Completed Tasks</h3>
          <p style={statStyle}>{completedTasks}</p>
        </div>

        <div style={cardStyle}>
          <h3>Active Tasks</h3>
          <p style={statStyle}>{activeTasks}</p>
        </div>

        <div style={cardStyle}>
          <h3>High Priority</h3>
          <p style={statStyle}>{highPriorityTasks}</p>
        </div>
      </div>

      <h3>Recent Tasks</h3>

      {tasks.length === 0 ? (
        <p>No tasks yet.</p>
      ) : (
        tasks.slice(0, 5).map((task) => (
          <div key={task.id} style={listStyle}>
            <strong>{task.title}</strong>
            <p>Status: {task.status}</p>
            <p>Priority: {task.priority}</p>
            <p>Project: {task.project_name}</p>
          </div>
        ))
      )}
    </div>
  );
};

const cardStyle = {
  border: "1px solid #555",
  borderRadius: "10px",
  padding: "16px",
  backgroundColor: "#181820",
  textAlign: "center",
};

const statStyle = {
  fontSize: "32px",
  fontWeight: "bold",
  margin: "8px 0",
};

const listStyle = {
  border: "1px solid #555",
  borderRadius: "8px",
  padding: "12px",
  marginBottom: "10px",
  textAlign: "left",
};

export default Dashboard;