import React, { useEffect, useState } from "react";

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    project_id: "",
    title: "",
    description: "",
    status: "active",
    priority: "medium",
    due_date: "",
  });

  const token = localStorage.getItem("token");

  const fetchAll = async () => {
    try {
      setLoading(true);

      const [tasksRes, projectsRes] = await Promise.all([
        fetch("http://localhost:3001/api/tasks", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch("http://localhost:3001/api/projects", {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      const [tasksData, projectsData] = await Promise.all([
        tasksRes.json(),
        projectsRes.json(),
      ]);

      if (!tasksRes.ok) {
        throw new Error(tasksData.error || tasksData.message || "Tasks fetch failed");
      }

      if (!projectsRes.ok) {
        throw new Error(projectsData.error || projectsData.message || "Projects fetch failed");
      }

      setTasks(tasksData);
      setProjects(projectsData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();

    if (!form.project_id || !form.title) {
      alert("Project and title are required");
      return;
    }

    try {
      const res = await fetch("http://localhost:3001/api/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          project_id: Number(form.project_id),
          name: form.title,
          description: form.description,
          status: form.status,
          priority: form.priority,
          due_date: form.due_date || null,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || data.message || "Create task failed");
      }

      setForm({
        project_id: "",
        title: "",
        description: "",
        status: "active",
        priority: "medium",
        due_date: "",
      });

      fetchAll();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleStatusChange = async (task, newStatus) => {
    try {
      const res = await fetch(`http://localhost:3001/api/tasks/${task.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          project_id: Number(task.project_id),
          name: task.name || task.title || task.description || "Untitled Task",
          description: task.description || "",
          status: newStatus,
          priority: task.priority || "medium",
          due_date: task.due_date || null,
          assigned_to: task.assigned_to || null,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || data.message || "Failed to update task");
      }

      fetchAll();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteTask = async (id) => {
    if (!window.confirm("Delete this task?")) return;

    try {
      const res = await fetch(`http://localhost:3001/api/tasks/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || data.message || "Failed to delete task");
      }

      fetchAll();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div>Loading tasks...</div>;
  if (error) return <div style={{ color: "red" }}>Error: {error}</div>;

  return (
    <div>
      <h2>Tasks</h2>

      <form
        onSubmit={handleCreateTask}
        style={{
          marginBottom: 20,
          padding: 16,
          border: "1px solid #555",
          borderRadius: 8,
          textAlign: "left",
        }}
      >
        <h3>Create Task</h3>

        <div style={{ marginBottom: 10 }}>
          <label>Project</label>
          <br />
          <select
            name="project_id"
            value={form.project_id}
            onChange={handleChange}
          >
            <option value="">Select project</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div style={{ marginBottom: 10 }}>
          <label>Title</label>
          <br />
          <input name="title" value={form.title} onChange={handleChange} />
        </div>

        <div style={{ marginBottom: 10 }}>
          <label>Description</label>
          <br />
          <input
            name="description"
            value={form.description}
            onChange={handleChange}
          />
        </div>

        <div style={{ marginBottom: 10 }}>
          <label>Status</label>
          <br />
          <select name="status" value={form.status} onChange={handleChange}>
            <option value="active">active</option>
            <option value="on hold">on hold</option>
            <option value="completed">completed</option>
          </select>
        </div>

        <div style={{ marginBottom: 10 }}>
          <label>Priority</label>
          <br />
          <select name="priority" value={form.priority} onChange={handleChange}>
            <option value="low">low</option>
            <option value="medium">medium</option>
            <option value="high">high</option>
          </select>
        </div>

        <div style={{ marginBottom: 10 }}>
          <label>Due Date</label>
          <br />
          <input
            type="date"
            name="due_date"
            value={form.due_date}
            onChange={handleChange}
          />
        </div>

        <button type="submit">+ Create Task</button>
      </form>

      {tasks.length === 0 ? (
        <p>No tasks found.</p>
      ) : (
        tasks.map((task) => (
          <div
            key={task.id}
            style={{
              border: "1px solid #555",
              borderRadius: "8px",
              padding: "16px",
              marginBottom: "12px",
              textAlign: "left",
            }}
          >
            <h3>{task.name || task.title || task.description || "Untitled Task"}</h3>
            <p>{task.description}</p>

            <p>
              <strong>Status:</strong>{" "}
              <select
                value={task.status}
                onChange={(e) => handleStatusChange(task, e.target.value)}
              >
                <option value="active">active</option>
                <option value="on hold">on hold</option>
                <option value="completed">completed</option>
              </select>
            </p>

            <p>
              <strong>Priority:</strong> {task.priority}
            </p>
            <p>
              <strong>Project:</strong> {task.project_name}
            </p>
            <p>
              <strong>Assigned To:</strong>{" "}
              {task.assigned_to_name || "Unassigned"}
            </p>
            <p>
              <strong>Due Date:</strong> {task.due_date || "None"}
            </p>

            <button
              onClick={() => handleDeleteTask(task.id)}
              style={{
                marginTop: "10px",
                padding: "8px 12px",
                backgroundColor: "#e53935",
                color: "white",
                border: "none",
                borderRadius: "5px",
                cursor: "pointer",
              }}
            >
              Delete Task
            </button>
          </div>
        ))
      )}
    </div>
  );
};

export default Tasks;