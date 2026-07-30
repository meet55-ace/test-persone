import { Router } from 'express';
import pool from '../../db.js';
import { verifyToken, requireRole } from '../../middleware/auth.js';
import { findEmployeeId, makeUniqueCode, projectStatuses } from './projectHelpers.js';

const router = Router();

/*
{
  "chart": {
    "completed": 20,
    "pending": 4,
    "open": 5,
    "in_progress": 8
  },
  "team": [
    {
      "name": "Meet",
      "completed": 5,
      "remaining": 3
    }
  ],
  "overdue": [],
  "active": []
}
  Need this information for the dashboard, so we can show a summary of all projects, their tasks, and team members. The chart data will be used to display a pie chart of task statuses, the team data will show each team member's completed and remaining tasks, and the overdue and active arrays will list any overdue or active tasks across all projects.

*/

router.get('/project/dashboard/:projectCode', verifyToken, requireRole('admin'), async (req, res) => {
    try {
        const { projectCode } = req.params;

        const [chartRows] = await pool.query(`
        SELECT t.status, COUNT(*) AS count 
        FROM tasks t
        WHERE t.project_id = ?
        GROUP BY t.status
    `, [projectCode]);

        const chartData = {
            completed: 0,
            pending: 0,
            open: 0,
            in_progress: 0
        };

        chartRows.forEach(row => {
            if (row.status === 'completed') chartData.completed = row.count;
            else if (row.status === 'pending') chartData.pending = row.count;
            else if (row.status === 'open') chartData.open = row.count;
            else if (row.status === 'in_progress') chartData.in_progress = row.count;

        });

        const [teamRows] = await pool.query(`
        SELECT e.first_name, e.last_name, 
               SUM(CASE WHEN t.status = 'completed' THEN 1 ELSE 0 END) AS completed,
               SUM(CASE WHEN t.status != 'completed' THEN 1 ELSE 0 END) AS remaining
        FROM employees e
        LEFT JOIN project_users pu ON e.id = pu.employee_id
        LEFT JOIN tasks t ON pu.project_id = t.project_id
        WHERE t.project_id = ?
        GROUP BY e.id
    `, [projectCode]);

        const teamData = teamRows.map(row => ({
            name: `${row.first_name} ${row.last_name}`,
            completed: row.completed,
            remaining: row.remaining
        }));

        const [overdueRows] = await pool.query(`
        SELECT t.id, t.name, t.due_date, p.name AS project_name
        FROM tasks t
        JOIN projects p ON t.project_id = p.id
        WHERE t.project_id = ? AND t.status != 'completed' AND t.due_date < NOW()
    `, [projectCode]);

        const overdueData = overdueRows.map(row => ({
            id: row.id,
            name: row.name,
            due_date: row.due_date,
            project_name: row.project_name
        }));

        const [activeRows] = await pool.query(`
        SELECT t.id, t.name, t.status, p.name AS project_name
        FROM tasks t
        JOIN projects p ON t.project_id = p.id
        WHERE t.project_id = ? AND t.status != 'completed'
    `, [projectCode]);

        const activeData = activeRows.map(row => ({
            id: row.id,
            name: row.name,
            status: row.status,
            project_name: row.project_name
        }));

        res.json({
            chart: chartData,
            team: teamData,
            overdue: overdueData,
            active: activeData
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch dashboard data' });
    }
});

export default router;
