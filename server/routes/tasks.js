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
        tasks.title,
        tasks.description,
        tasks.status,
        tasks.priority,
        tasks.due_date,
        tasks.assigned_to,
        tasks.created_by,
        tasks.created_at,
        projects.name AS project_name,
        assigned_user.name AS assigned_to_name,
        creator.name AS created_by_name
      FROM tasks
      JOIN projects ON tasks.project_id = projects.id
      LEFT JOIN users AS assigned_user ON tasks.assigned_to = assigned_user.id
      JOIN users AS creator ON tasks.created_by = creator.id
      ORDER BY tasks.created_at DESC
    `);

    return res.json(tasks);
  } catch (error) {
    console.error("Get tasks error:", error.message);
    return res.status(500).json({ message: "Server error fetching tasks." });
  }
});

/*
  GET /api/tasks/:id
  All authenticated users can view one task
*/
router.get("/:id", authenticateToken, async (req, res) => {
  try {
    const db = getDB();

    const task = await db.get(
      `
      SELECT
        tasks.id,
        tasks.project_id,
        tasks.title,
        tasks.description,
        tasks.status,
        tasks.priority,
        tasks.due_date,
        tasks.assigned_to,
        tasks.created_by,
        tasks.created_at,
        projects.name AS project_name,
        assigned_user.name AS assigned_to_name,
        creator.name AS created_by_name
      FROM tasks
      JOIN projects ON tasks.project_id = projects.id
      LEFT JOIN users AS assigned_user ON tasks.assigned_to = assigned_user.id
      JOIN users AS creator ON tasks.created_by = creator.id
      WHERE tasks.id = ?
      `,
      [req.params.id]
    );

    if (!task) {
      return res.status(404).json({ message: "Task not found." });
    }

    return res.json(task);
  } catch (error) {
    console.error("Get task error:", error.message);
    return res.status(500).json({ message: "Server error fetching task." });
  }
});

/*
  GET /api/tasks/project/:projectId
  All authenticated users can view tasks by project
*/
router.get("/project/:projectId", authenticateToken, async (req, res) => {
  try {
    const db = getDB();

    const tasks = await db.all(
      `
      SELECT
        tasks.id,
        tasks.project_id,
        tasks.title,
        tasks.description,
        tasks.status,
        tasks.priority,
        tasks.due_date,
        tasks.assigned_to,
        tasks.created_by,
        tasks.created_at,
        assigned_user.name AS assigned_to_name,
        creator.name AS created_by_name
      FROM tasks
      LEFT JOIN users AS assigned_user ON tasks.assigned_to = assigned_user.id
      JOIN users AS creator ON tasks.created_by = creator.id
      WHERE tasks.project_id = ?
      ORDER BY tasks.created_at DESC
      `,
      [req.params.projectId]
    );

    return res.json(tasks);
  } catch (error) {
    console.error("Get project tasks error:", error.message);
    return res.status(500).json({ message: "Server error fetching project tasks." });
  }
});

/*
  POST /api/tasks
  Admin and manager can create tasks
*/
router.post(
  "/",
  authenticateToken,
  authorizeRoles("admin", "manager"),
  async (req, res) => {
    try {
      const {
        project_id,
        title,
        description,
        status,
        priority,
        due_date,
        assigned_to,
      } = req.body;

      if (!project_id || !title) {
        return res.status(400).json({
          message: "Project ID and task title are required.",
        });
      }

      const validStatuses = ["todo", "in progress", "done"];
      const validPriorities = ["low", "medium", "high"];

      const taskStatus = status || "todo";
      const taskPriority = priority || "medium";

      if (!validStatuses.includes(taskStatus)) {
        return res.status(400).json({ message: "Invalid task status." });
      }

      if (!validPriorities.includes(taskPriority)) {
        return res.status(400).json({ message: "Invalid task priority." });
      }

      const db = getDB();

      const project = await db.get(
        "SELECT id FROM projects WHERE id = ?",
        [project_id]
      );

      if (!project) {
        return res.status(404).json({ message: "Project not found." });
      }

      if (assigned_to) {
        const assignedUser = await db.get(
          "SELECT id FROM users WHERE id = ?",
          [assigned_to]
        );

        if (!assignedUser) {
          return res.status(404).json({ message: "Assigned user not found." });
        }
      }

      const result = await db.run(
        `
        INSERT INTO tasks (
          project_id,
          title,
          description,
          status,
          priority,
          due_date,
          assigned_to,
          created_by
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `,
        [
          project_id,
          title,
          description || "",
          taskStatus,
          taskPriority,
          due_date || null,
          assigned_to || null,
          req.user.id,
        ]
      );

      const newTask = await db.get(
        "SELECT * FROM tasks WHERE id = ?",
        [result.lastID]
      );

      return res.status(201).json({
        message: "Task created successfully.",
        task: newTask,
      });
    } catch (error) {
      console.error("Create task error:", error.message);
      return res.status(500).json({ message: "Server error creating task." });
    }
  }
);

/*
  PUT /api/tasks/:id
  Admin and manager can fully update tasks
  Members can only update status on their own assigned tasks
*/
router.put("/:id", authenticateToken, async (req, res) => {
  try {
    const db = getDB();

    const existingTask = await db.get(
      "SELECT * FROM tasks WHERE id = ?",
      [req.params.id]
    );

    if (!existingTask) {
      return res.status(404).json({ message: "Task not found." });
    }

    const validStatuses = ["todo", "in progress", "done"];
    const validPriorities = ["low", "medium", "high"];

    if (req.user.role === "member") {
      if (existingTask.assigned_to !== req.user.id) {
        return res.status(403).json({
          message: "Members can only update their own assigned tasks.",
        });
      }

      const { status } = req.body;

      if (!status || !validStatuses.includes(status)) {
        return res.status(400).json({
          message: "Members can only update task status with a valid value.",
        });
      }

      await db.run(
        "UPDATE tasks SET status = ? WHERE id = ?",
        [status, req.params.id]
      );

      const updatedTask = await db.get(
        "SELECT * FROM tasks WHERE id = ?",
        [req.params.id]
      );

      return res.json({
        message: "Task status updated successfully.",
        task: updatedTask,
      });
    }

    if (!["admin", "manager"].includes(req.user.role)) {
      return res.status(403).json({
        message: "You do not have permission to update tasks.",
      });
    }

    const {
      project_id,
      title,
      description,
      status,
      priority,
      due_date,
      assigned_to,
    } = req.body;

    if (!project_id || !title) {
      return res.status(400).json({
        message: "Project ID and task title are required.",
      });
    }

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid task status." });
    }

    if (!validPriorities.includes(priority)) {
      return res.status(400).json({ message: "Invalid task priority." });
    }

    const project = await db.get(
      "SELECT id FROM projects WHERE id = ?",
      [project_id]
    );

    if (!project) {
      return res.status(404).json({ message: "Project not found." });
    }

    if (assigned_to) {
      const assignedUser = await db.get(
        "SELECT id FROM users WHERE id = ?",
        [assigned_to]
      );

      if (!assignedUser) {
        return res.status(404).json({ message: "Assigned user not found." });
      }
    }

    await db.run(
      `
      UPDATE tasks
      SET project_id = ?, title = ?, description = ?, status = ?, priority = ?, due_date = ?, assigned_to = ?
      WHERE id = ?
      `,
      [
        project_id,
        title,
        description || "",
        status,
        priority,
        due_date || null,
        assigned_to || null,
        req.params.id,
      ]
    );

    const updatedTask = await db.get(
      "SELECT * FROM tasks WHERE id = ?",
      [req.params.id]
    );

    return res.json({
      message: "Task updated successfully.",
      task: updatedTask,
    });
  } catch (error) {
    console.error("Update task error:", error.message);
    return res.status(500).json({ message: "Server error updating task." });
  }
});

/*
  DELETE /api/tasks/:id
  Only admin and manager can delete tasks
*/
router.delete(
  "/:id",
  authenticateToken,
  authorizeRoles("admin", "manager"),
  async (req, res) => {
    try {
      const db = getDB();

      const existingTask = await db.get(
        "SELECT * FROM tasks WHERE id = ?",
        [req.params.id]
      );

      if (!existingTask) {
        return res.status(404).json({ message: "Task not found." });
      }

      await db.run("DELETE FROM tasks WHERE id = ?", [req.params.id]);

      return res.json({ message: "Task deleted successfully." });
    } catch (error) {
      console.error("Delete task error:", error.message);
      return res.status(500).json({ message: "Server error deleting task." });
    }
  }
);

module.exports = router;