import { Router } from "express";
import pool from "../../db.js";
import { verifyToken, requireRole } from "../../middleware/auth.js";
import { findEmployeeId, findIdByCode } from "./projectHelpers.js";
const router = Router();
const statuses = new Set(["open", "pending", "in_progress", "closed", "all"]);
const sortColumns = {
  id: "t.id",
  due_date: "t.due_date",
  start_date: "t.start_date",
  priority: "t.priority",
  status: "t.status",
  task_name: "t.task_name",
  project_name: "p.name",
};

// GET /api/tasks - cross-project task listing (all projects, all tasks) for the global "Tasks" menu.
router.get(
  "/",
  verifyToken,
  requireRole(
    "admin",
    "pm",
    "project_manager",
    "employee",
    "client",
    "user",
    "emp",
  ),
  async (req, res) => {
    const {
      status = "all",
      priority,
      owner_code,
      project_unique_code,
      search,
      page = 1,
      limit = 20,
      sort_by = "id",
      sort_dir = "desc",
    } = req.query;

    if (!statuses.has(status))
      return res.status(400).json({ error: "Invalid task status" });
    if (!sortColumns[sort_by])
      return res.status(400).json({ error: "Invalid sort_by field" });
    if (!["asc", "desc"].includes(String(sort_dir).toLowerCase()))
      return res.status(400).json({ error: "sort_dir must be asc or desc" });

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const offset = (pageNum - 1) * limitNum;

    try {
      const conditions = ["1=1"];
      const params = [];

      if (req.user.role === "client") {
        conditions.push(
          "(p.client_id = ? OR p.id IN (SELECT pc.project_id FROM project_clients pc WHERE pc.client_id = ?)) AND t.client_id = ?",
        );
        params.push(req.user.client_id, req.user.client_id, req.user.client_id);
      } else if (
  req.user.role === 'employee' ||
  (req.user.user_type === 'user' &&
    req.user.role !== 'pm' &&
    req.user.role !== 'project_manager')
) {
    conditions.push(
      't.id IN (SELECT ta.task_id FROM task_assignees ta WHERE ta.employee_id = (SELECT id FROM employees WHERE unique_code = ?))'
    );
    params.push(req.user.user_code);
}

      if (status !== "all") {
        conditions.push("t.status=?");
        params.push(status);
      }
      if (priority) {
        conditions.push("t.priority=?");
        params.push(priority);
      }
      if (search) {
        conditions.push("t.task_name LIKE ?");
        params.push(`%${search}%`);
      }
      if (owner_code) {
        const id = await findEmployeeId(owner_code);
        if (!id)
          return res.json({
            data: [],
            pagination: {
              page: pageNum,
              limit: limitNum,
              total: 0,
              total_pages: 0,
            },
          });
        conditions.push("t.owner_id=?");
        params.push(id);
      }
      if (project_unique_code) {
        const id = await findIdByCode("projects", project_unique_code);
        if (!id)
          return res.json({
            data: [],
            pagination: {
              page: pageNum,
              limit: limitNum,
              total: 0,
              total_pages: 0,
            },
          });
        conditions.push("t.project_id=?");
        params.push(id);
      }

      const whereClause = conditions.join(" AND ");
      const fromClause = `FROM tasks t LEFT JOIN projects p ON p.id=t.project_id LEFT JOIN task_lists tl ON tl.id=t.task_list_id LEFT JOIN employees e ON e.id=t.owner_id LEFT JOIN clients cl ON cl.id=t.client_id LEFT JOIN user u_cl ON u_cl.user_code = cl.unique_code WHERE ${whereClause}`;

      const [[{ total }]] = await pool.query(
        `SELECT COUNT(*) AS total ${fromClause}`,
        params,
      );

      const orderCol = sortColumns[sort_by];
      const orderDir =
        String(sort_dir).toLowerCase() === "desc" ? "DESC" : "ASC";
      const [rows] = await pool.query(
        `SELECT t.unique_code,t.task_name,p.unique_code AS project_unique_code,p.name AS project_name,p.project_code,
        tl.unique_code AS task_list_unique_code,tl.name AS task_list_name,
        t.start_date,t.due_date,t.priority,t.status,t.percent_complete,t.id AS task_id,
        e.unique_code AS owner_unique_code,CONCAT(e.first_name,' ',e.last_name) AS owner_name,
        cl.unique_code AS client_unique_code, cl.company_name AS client_company_name, CONCAT(cl.first_name, ' ', IFNULL(cl.last_name, '')) AS client_name,
        u_cl.user_name AS client_username,
        (SELECT CONCAT('[',GROUP_CONCAT(JSON_OBJECT('unique_code',emp.unique_code,'name',CONCAT(emp.first_name,' ',emp.last_name)) SEPARATOR ','),']')
         FROM task_assignees ta JOIN employees emp ON emp.id=ta.employee_id WHERE ta.task_id=t.id) AS assignees_json
       ${fromClause} ORDER BY ${orderCol} ${orderDir} LIMIT ? OFFSET ?`,
        [...params, limitNum, offset],
      );

      const data = rows.map(({ assignees_json, ...row }) => {
        let parsedAssignees = assignees_json ? JSON.parse(assignees_json) : [];
        let ownerName = row.owner_name;
        let clientName = row.client_name;
        let clientCompany = row.client_company_name;
        let clientUsername = row.client_username || row.client_name;

        if (req.user.role === "client") {
          if (parsedAssignees.length > 0 || ownerName) {
            parsedAssignees = [{ unique_code: "dev", name: "Dev" }];
            ownerName = "Dev";
          }
        } else if (
          req.user.role === "employee" ||
          req.user.user_type === "user"
        ) {
          if (clientName || row.client_unique_code) {
            clientName = "Client assign";
            clientCompany = null;
          }
        }

        return {
          ...row,
          client_name: clientName,
          client_company_name: clientCompany,
          client_username: clientUsername,
          owner_name: ownerName,
          assignees: parsedAssignees,
        };
      });

      res.json({
        data,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          total_pages: Math.ceil(total / limitNum),
        },
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to fetch tasks" });
    }
  },
);
export default router;
