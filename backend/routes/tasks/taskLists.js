import { Router } from "express";
import pool from "../../db.js";
import { verifyToken, requireRole } from "../../middleware/auth.js";
import { makeUniqueCode } from "./projectHelpers.js";
const router = Router({ mergeParams: true });
router.get("/", verifyToken, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT tl.unique_code, tl.name, tl.sort_order, tl.is_completed_list, (SELECT COUNT(*) FROM tasks t WHERE t.task_list_id=tl.id) AS tasks_total, (SELECT COUNT(*) FROM tasks t WHERE t.task_list_id=tl.id AND t.status='closed') AS tasks_completed FROM task_lists tl WHERE tl.project_id=? ORDER BY tl.sort_order, tl.id`,
      [req.projectId],
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch task lists" });
  }
});
router.post("/", verifyToken, requireRole("admin", "client", "pm", "project_manager"), async (req, res) => {
  if (!req.body.name)
    return res.status(400).json({ error: "Task list name is required" });
  try {
    const [[{ maxOrder }]] = await pool.query(
      "SELECT COALESCE(MAX(sort_order), -1) AS maxOrder FROM task_lists WHERE project_id=?",
      [req.projectId],
    );
    const unique_code = makeUniqueCode();
    const sort_order = maxOrder + 1;
    await pool.query(
      "INSERT INTO task_lists (unique_code, project_id, name, sort_order) VALUES (?, ?, ?, ?)",
      [unique_code, req.projectId, req.body.name, sort_order],
    );
    res
      .status(201)
      .json({
        message: "Task list created successfully",
        task_list: {
          unique_code,
          name: req.body.name,
          sort_order,
          is_completed_list: 0,
          tasks_total: 0,
          tasks_completed: 0,
        },
      });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create task list" });
  }
});
router.put(
  "/:taskListCode",
  verifyToken,
  requireRole("admin", "client", "pm", "project_manager"),
  async (req, res) => {
    try {
      const { name, sort_order, is_completed_list } = req.body;
      const [r] = await pool.query(
        "UPDATE task_lists SET name=COALESCE(?,name), sort_order=COALESCE(?,sort_order), is_completed_list=COALESCE(?,is_completed_list) WHERE unique_code=? AND project_id=?",
        [
          name ?? null,
          sort_order ?? null,
          is_completed_list ?? null,
          req.params.taskListCode,
          req.projectId,
        ],
      );
      if (!r.affectedRows)
        return res.status(404).json({ error: "Task list not found" });
      res.json({ message: "Task list updated successfully" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to update task list" });
    }
  },
);
router.delete(
  "/:taskListCode",
  verifyToken,
  requireRole("admin", "client", "pm", "project_manager"),
  async (req, res) => {
    try {
      const [r] = await pool.query(
        "DELETE FROM task_lists WHERE unique_code=? AND project_id=?",
        [req.params.taskListCode, req.projectId],
      );
      if (!r.affectedRows)
        return res.status(404).json({ error: "Task list not found" });
      res.json({ message: "Task list deleted successfully" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to delete task list" });
    }
  },
);
export default router;
