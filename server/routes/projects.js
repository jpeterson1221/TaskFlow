const express = require("express");
const { getDB } = require("../database/db");
const { authenticateToken } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

/*
  GET /api/projects
  All authenticated users can view projects
*/
router.get("/", authenticateToken, async (req, res) => {
  try {
    const db = getDB();

    const projects = await db.all(`
      SELECT 
        projects.id,
        projects.name,
        projects.description,
        projects.due_date,
        projects.status,
        projects.created_by,
        projects.created_at,
        users.name AS creator_name
      FROM projects
      JOIN users ON projects.created_by = users.id
      ORDER BY projects.created_at DESC
    `);

    return res.json(projects);
  } catch (error) {
    console.error("Get projects error:", error.message);
    return res.status(500).json({ message: "Server error fetching projects." });
  }
});

/*
  GET /api/projects/:id
  All authenticated users can view one project
*/
router.get("/:id", authenticateToken, async (req, res) => {
  try {
    const db = getDB();

    const project = await db.get(
      `
      SELECT 
        projects.id,
        projects.name,
        projects.description,
        projects.due_date,
        projects.status,
        projects.created_by,
        projects.created_at,
        users.name AS creator_name
      FROM projects
      JOIN users ON projects.created_by = users.id
      WHERE projects.id = ?
      `,
      [req.params.id]
    );

    if (!project) {
      return res.status(404).json({ message: "Project not found." });
    }

    return res.json(project);
  } catch (error) {
    console.error("Get project error:", error.message);
    return res.status(500).json({ message: "Server error fetching project." });
  }
});

/*
  POST /api/projects
  Only admin and manager can create projects
*/
router.post(
  "/",
  authenticateToken,
  authorizeRoles("admin", "manager"),
  async (req, res) => {
    try {
      const { name, description, due_date, status } = req.body;

      if (!name) {
        return res.status(400).json({ message: "Project name is required." });
      }

      const validStatuses = ["active", "completed", "on hold"];
      const projectStatus = status || "active";

      if (!validStatuses.includes(projectStatus)) {
        return res.status(400).json({ message: "Invalid project status." });
      }

      const db = getDB();

      const result = await db.run(
        `
        INSERT INTO projects (name, description, due_date, status, created_by)
        VALUES (?, ?, ?, ?, ?)
        `,
        [
          name,
          description || "",
          due_date || null,
          projectStatus,
          req.user.id,
        ]
      );

      const newProject = await db.get(
        "SELECT * FROM projects WHERE id = ?",
        [result.lastID]
      );

      return res.status(201).json({
        message: "Project created successfully.",
        project: newProject,
      });
    } catch (error) {
      console.error("Create project error:", error.message);
      return res.status(500).json({ message: "Server error creating project." });
    }
  }
);

/*
  PUT /api/projects/:id
  Only admin and manager can update projects
*/
router.put(
  "/:id",
  authenticateToken,
  authorizeRoles("admin", "manager"),
  async (req, res) => {
    try {
      const { name, description, due_date, status } = req.body;

      if (!name) {
        return res.status(400).json({ message: "Project name is required." });
      }

      const validStatuses = ["active", "completed", "on hold"];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ message: "Invalid project status." });
      }

      const db = getDB();

      const existingProject = await db.get(
        "SELECT * FROM projects WHERE id = ?",
        [req.params.id]
      );

      if (!existingProject) {
        return res.status(404).json({ message: "Project not found." });
      }

      await db.run(
        `
        UPDATE projects
        SET name = ?, description = ?, due_date = ?, status = ?
        WHERE id = ?
        `,
        [name, description || "", due_date || null, status, req.params.id]
      );

      const updatedProject = await db.get(
        "SELECT * FROM projects WHERE id = ?",
        [req.params.id]
      );

      return res.json({
        message: "Project updated successfully.",
        project: updatedProject,
      });
    } catch (error) {
      console.error("Update project error:", error.message);
      return res.status(500).json({ message: "Server error updating project." });
    }
  }
);

/*
  DELETE /api/projects/:id
  Only admin can delete projects
*/
router.delete(
  "/:id",
  authenticateToken,
  authorizeRoles("admin"),
  async (req, res) => {
    try {
      const db = getDB();

      const existingProject = await db.get(
        "SELECT * FROM projects WHERE id = ?",
        [req.params.id]
      );

      if (!existingProject) {
        return res.status(404).json({ message: "Project not found." });
      }

      await db.run("DELETE FROM projects WHERE id = ?", [req.params.id]);

      return res.json({ message: "Project deleted successfully." });
    } catch (error) {
      console.error("Delete project error:", error.message);
      return res.status(500).json({ message: "Server error deleting project." });
    }
  }
);

module.exports = router;