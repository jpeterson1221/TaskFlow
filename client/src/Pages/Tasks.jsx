import React, { useEffect, useState } from "react";

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // form state
  const [form, setForm] = useState({
    project_id: "",
    title: "",
    description: "",
    status: "todo",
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

      if (!tasksRes.ok) throw new Error(tasksData.message || "Tasks fetch failed");
      if (!projectsRes.ok) throw new Error(projectsData.message || "Projects fetch failed");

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
    // eslint-disable-next-line
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();

    if (!form.project_id || !form.title) {
      return alert("Project and title are required");
    }

    try {
      const res = await fetch("http://localhost:3001/api/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...form,
          project_id: Number(form.project_id),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Create task failed");

      // reset + refresh
      setForm({
        project_id: "",
        title: "",
        description: "",
        status: "todo",
        priority: "medium",
        due_date: "",
      });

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

      {/* Create Task Form */}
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
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
          />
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
            <option value="todo">todo</option>
            <option value="in progress">in progress</option>
            <option value="done">done</option>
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

      {/* Task List */}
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
            <h3>{task.title}</h3>
            <p>{task.description}</p>
            <p><strong>Status:</strong> {task.status}</p>
            <p><strong>Priority:</strong> {task.priority}</p>
            <p><strong>Project:</strong> {task.project_name}</p>
            <p><strong>Assigned To:</strong> {task.assigned_to_name || "Unassigned"}</p>
            <p><strong>Due Date:</strong> {task.due_date || "None"}</p>
          </div>
        ))
      )}
    </div>
  );
};

export default Tasks;