const express = require("express");
const { getDB } = require("../database/db");
const { authenticateToken } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

/*
    GET /api/tasks
    All authenticated users can view tasks
*/
router.get("/", authenticateToken, async (req, res) => {
  try {
    const db = getDB();

    const tasks = await db.all(`
      SELECT
        tasks.id,
        tasks.project_id,
        tasks.name,
        tasks.description,
        tasks.due_date,
        tasks.status,
        tasks.priority,
        tasks.created_by,
        tasks.assigned_to,
        tasks.created_at,
        projects.name AS project_name
      FROM tasks
      LEFT JOIN projects ON tasks.project_id = projects.id
    `);

    return res.json(tasks);
  } catch (error) {
    console.error("Error fetching tasks:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

/*
    GET /api/tasks?project_id=1
    All authenticated users can view tasks for a specific project
*/
router.get("/project/:projectId", authenticateToken, async (req, res) => {
  try {
    const db = getDB();
    const { projectId } = req.params;

    const project = await db.get(
      "SELECT id, name FROM projects WHERE id = ?",
      [projectId]
    );

    if (!project) {
      return res.status(404).json({ error: "Project not found." });
    }

    const tasks = await db.all(
      `
      SELECT
        tasks.id,
        tasks.project_id,
        tasks.name,
        tasks.description,
        tasks.due_date,
        tasks.status,
        tasks.priority,
        tasks.created_by,
        tasks.assigned_to,
        tasks.created_at
      FROM tasks
      WHERE tasks.project_id = ?
      ORDER BY tasks.created_at DESC
      `,
      [projectId]
    );

    return res.json({
      project,
      tasks,
    });
  } catch (error) {
    console.error("Error fetching project tasks:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

/*
    GET /api/tasks/:id
    All authenticated users can view one task
*/
router.get("/:id", authenticateToken, async (req, res) => {
  try {
    const db = getDB();
    const { id } = req.params;

    const task = await db.get(
      `
      SELECT
        tasks.id,
        tasks.project_id,
        tasks.name,
        tasks.description,
        tasks.due_date,
        tasks.status,
        tasks.priority,
        tasks.created_by,
        tasks.assigned_to,
        tasks.created_at,
        projects.name AS project_name
      FROM tasks
      LEFT JOIN projects ON tasks.project_id = projects.id
      WHERE tasks.id = ?
      `,
      [id],
    );

    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }

    return res.json(task);
  } catch (error) {
    console.error("Error fetching task:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

/*
    POST /api/tasks
    Only admin and manager can create tasks
*/
router.post(
  "/",
  authenticateToken,
  authorizeRoles("admin", "manager"),
  async (req, res) => {
    try {
      const db = getDB();
      const {
        name,
        description,
        due_date,
        status = "active",
        priority = "medium",
        project_id,
        assigned_to = null,
      } = req.body;

      if (!name || !name.trim()) {
        return res.status(400).json({ error: "Task name is required." });
      }

      if (!project_id) {
        return res.status(400).json({ error: "Project ID is required." });
      }

      const validStatuses = ["active", "completed", "on hold"];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: "Invalid task status." });
      }

      const validPriorities = ["low", "medium", "high"];
      if (!validPriorities.includes(priority)) {
        return res.status(400).json({ error: "Invalid task priority." });
      }

      const existingProject = await db.get(
        "SELECT id FROM projects WHERE id = ?",
        [project_id],
      );

      if (!existingProject) {
        return res.status(404).json({ error: "Project not found." });
      }

      if (assigned_to !== null) {
        const existingUser = await db.get("SELECT id FROM users WHERE id = ?", [
          assigned_to,
        ]);

        if (!existingUser) {
          return res.status(404).json({ error: "Assigned user not found." });
        }
      }

      const result = await db.run(
        `
        INSERT INTO tasks (
          name,
          description,
          due_date,
          status,
          priority,
          project_id,
          created_by,
          assigned_to
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `,
        [
          name.trim(),
          description || "",
          due_date || null,
          status,
          priority,
          project_id,
          req.user.id,
          assigned_to,
        ],
      );

      const task = await db.get("SELECT * FROM tasks WHERE id = ?", [
        result.lastID,
      ]);

      return res.status(201).json(task);
    } catch (error) {
      console.error("Error creating task:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  },
);

/*
    PUT /api/tasks/:id
    Only admin and manager can update tasks
*/
router.put(
  "/:id",
  authenticateToken,
  authorizeRoles("admin", "manager"),
  async (req, res) => {
    try {
      const db = getDB();
      const { id } = req.params;
      const {
        name,
        description,
        due_date,
        status,
        priority,
        project_id,
        assigned_to,
      } = req.body;

      if (!name || !name.trim()) {
        return res.status(400).json({ error: "Task name is required." });
      }

      const validStatuses = ["active", "completed", "on hold"];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: "Invalid task status." });
      }

      const validPriorities = ["low", "medium", "high"];
      if (!validPriorities.includes(priority)) {
        return res.status(400).json({ error: "Invalid task priority." });
      }

      if (!project_id) {
        return res.status(400).json({ error: "Project ID is required." });
      }

      const existingTask = await db.get("SELECT * FROM tasks WHERE id = ?", [
        id,
      ]);
      if (!existingTask) {
        return res.status(404).json({ error: "Task not found." });
      }

      const existingProject = await db.get(
        "SELECT id FROM projects WHERE id = ?",
        [project_id],
      );
      if (!existingProject) {
        return res.status(404).json({ error: "Project not found." });
      }

      if (assigned_to !== null && assigned_to !== undefined) {
        const existingUser = await db.get("SELECT id FROM users WHERE id = ?", [
          assigned_to,
        ]);
        if (!existingUser) {
          return res.status(404).json({ error: "Assigned user not found." });
        }
      }

      await db.run(
        `
        UPDATE tasks
        SET
          name = ?,
          description = ?,
          due_date = ?,
          status = ?,
          priority = ?,
          project_id = ?,
          assigned_to = ?
        WHERE id = ?
        `,
        [
          name.trim(),
          description || "",
          due_date || null,
          status,
          priority,
          project_id,
          assigned_to ?? null,
          id,
        ],
      );

      const updatedTask = await db.get("SELECT * FROM tasks WHERE id = ?", [
        id,
      ]);

      return res.json({
        message: "Task updated successfully.",
        task: updatedTask,
      });
    } catch (error) {
      console.error("Update task error:", error);
      return res.status(500).json({ error: "Server error updating task." });
    }
  },
);

/*
    DELETE /api/tasks/:id
    Only admin can delete tasks
*/
router.delete(
  "/:id",
  authenticateToken,
  authorizeRoles("admin"),
  async (req, res) => {
    try {
      const db = getDB();
      const { id } = req.params;

      const existingTask = await db.get("SELECT * FROM tasks WHERE id = ?", [
        id,
      ]);

      if (!existingTask) {
        return res.status(404).json({ error: "Task not found." });
      }

      await db.run("DELETE FROM tasks WHERE id = ?", [id]);

      return res.json({ message: "Task deleted successfully." });
    } catch (error) {
      console.error("Delete task error:", error.message);
      return res.status(500).json({ error: "Server error deleting task." });
    }
  },
);

module.exports = router;
