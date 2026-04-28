import React, { useEffect, useState } from "react";

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [form, setForm] = useState({
    project_id: "",
    title: "",
    description: "",
    status: "active",
    priority: "medium",
    due_date: "",
  });

  const token = localStorage.getItem("token");
  const filteredTasks = filterStatus
  ? tasks.filter((task) => task.status === filterStatus)
  : tasks;
  const getStatusClass = (status) => {
    if (status === "completed") return "status-badge status-completed";
    if (status === "on hold") return "status-badge status-on-hold";
    return "status-badge status-active";
  };

  const fetchAll = async () => {
    try {
      setLoading(true);
      setError("");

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

      const sortedTasks = [...tasksData].sort((a, b) => {
        if (!a.due_date) return 1;
        if (!b.due_date) return -1;
        return new Date(a.due_date) - new Date(b.due_date);
      });

      setTasks(sortedTasks);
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
    if (!window.confirm("Are you sure you want to delete this task?")) return;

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

  if (loading) return <p className="loading-text">Loading tasks...</p>;
  if (error) return <p className="error-text">Error: {error}</p>;

  return (
    <div className="page-container">
      <h2>Tasks</h2>
      <div className="filter">
        <label>Filter by Status:</label>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="">All</option>
          <option value="active">Active</option>
          <option value="on hold">On Hold</option>
          <option value="completed">Completed</option>
        </select>
      </div>
      <button
        className="primary-button"
        style={{ marginBottom: 20 }}
        onClick={() => setShowForm((v) => !v)}
      >
        {showForm ? 'Hide Create Task' : '+ Create Task'}
      </button>
      {showForm && (
      <form onSubmit={handleCreateTask} className="form-card">
        <h3>Create Task</h3>

        <div>
          <label>Project</label>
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

        <div>
          <label>Title</label>
          <input name="title" value={form.title} onChange={handleChange} />
        </div>

        <div>
          <label>Description</label>
          <input
            name="description"
            value={form.description}
            onChange={handleChange}
          />
        </div>

        <div>
          <label>Status</label>
          <select name="status" value={form.status} onChange={handleChange}>
            <option value="active">active</option>
            <option value="on hold">on hold</option>
            <option value="completed">completed</option>
          </select>
        </div>

        <div>
          <label>Priority</label>
          <select name="priority" value={form.priority} onChange={handleChange}>
            <option value="low">low</option>
            <option value="medium">medium</option>
            <option value="high">high</option>
          </select>
        </div>

        <div>
          <label>Due Date</label>
          <input
            type="date"
            name="due_date"
            value={form.due_date}
            onChange={handleChange}
          />
        </div>

        <button type="submit" className="primary-button">
          + Create Task
        </button>
      </form>
      )}

      {filteredTasks.length === 0 ? (
        <p className="empty-text">No tasks yet. Create one to get started.</p>
      ) : (
        <div className="tasks-grid">
          {filteredTasks.map((task) => (
            <div key={task.id} className="card">
              <h3>{task.name || task.title || task.description || "Untitled Task"}</h3>
              <p>{task.description}</p>

              <p>
                <strong>Status:</strong>{" "}
                <span className={getStatusClass(task.status)}>
                  {task.status}
                </span>
              </p>

              <select
                value={task.status}
                onChange={(e) => handleStatusChange(task, e.target.value)}
              >
                <option value="active">active</option>
                <option value="on hold">on hold</option>
                <option value="completed">completed</option>
              </select>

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
                className="delete-button"
                onClick={() => handleDeleteTask(task.id)}
              >
                Delete Task
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Tasks;