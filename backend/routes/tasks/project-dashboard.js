import { Router } from 'express';
import pool from '../../db.js';
import { verifyToken, requireRole } from '../../middleware/auth.js';

const router = Router({ mergeParams: true });

router.get('/', verifyToken, requireRole('admin'), async (req, res) => {
    try {
        // Comes from resolveProjectId middleware
        const projectId = req.projectId;

        if (!projectId) {
            return res.status(400).json({
                error: 'Project ID not resolved'
            });
        }

        // Project details
        const [[project]] = await pool.query(`
            SELECT
                p.unique_code,
                p.name AS project_name,
                p.description,
                p.start_date,
                p.end_date,
                p.status,
                e.unique_code AS owner_code,
                CONCAT(e.first_name, ' ', e.last_name) AS owner_name,

                (
                    SELECT COUNT(*)
                    FROM project_users pu
                    WHERE pu.project_id = p.id
                ) AS users_count,

                (
                    SELECT COUNT(*)
                    FROM tasks t
                    WHERE t.project_id = p.id
                    AND t.status != 'closed'
                ) AS tasks_total,

                (
                    SELECT COUNT(*)
                    FROM tasks t
                    WHERE t.project_id = p.id
                    AND t.status = 'closed'
                ) AS tasks_completed

            FROM projects p
            LEFT JOIN employees e
                ON e.id = p.owner_id
            WHERE p.id = ?
        `, [projectId]);


        // Task status chart
        const [chartRows] = await pool.query(`
            SELECT
                t.status,
                COUNT(*) AS count
            FROM tasks t
            WHERE t.project_id = ?
            GROUP BY t.status
        `, [projectId]);


        const chart = {
            closed: 0,
            pending: 0,
            open: 0,
            in_progress: 0
        };

        chartRows.forEach(row => {
            if (chart[row.status] !== undefined) {
                chart[row.status] = Number(row.count);
            }
        });


        // Team progress
        const [team] = await pool.query(`
            SELECT
                e.unique_code,
                CONCAT(e.first_name,' ',e.last_name) AS employee_name,

                SUM(
                    CASE
                        WHEN t.status='closed'
                        THEN 1
                        ELSE 0
                    END
                ) AS completed,

                SUM(
                    CASE
                        WHEN t.status != 'closed'
                        THEN 1
                        ELSE 0
                    END
                ) AS remaining

            FROM project_users pu

            JOIN employees e
                ON e.id = pu.employee_id

            LEFT JOIN task_assignees ta
                ON ta.employee_id = e.id

            LEFT JOIN tasks t
                ON t.id = ta.task_id
                AND t.project_id = pu.project_id

            WHERE pu.project_id = ?

            GROUP BY e.id
        `, [projectId]);


        // Overdue tasks
        const [overdue] = await pool.query(`
            SELECT
                t.unique_code,
                t.task_name,

                p.unique_code AS project_unique_code,
                p.name AS project_name,

                tl.unique_code AS task_list_unique_code,
                tl.name AS task_list_name,

                t.start_date,
                t.due_date,
                t.priority,
                t.status,
                t.percent_complete,

                e.unique_code AS owner_unique_code,
                CONCAT(e.first_name,' ',e.last_name) AS owner_name

            FROM tasks t

            LEFT JOIN projects p
                ON p.id = t.project_id

            LEFT JOIN task_lists tl
                ON tl.id = t.task_list_id

            LEFT JOIN employees e
                ON e.id = t.owner_id

            WHERE t.project_id = ?
            AND t.status <> 'closed'
            AND t.due_date < NOW()

            ORDER BY t.due_date ASC
        `, [projectId]);


        // Active tasks
        const [active] = await pool.query(`
            SELECT
                t.unique_code,
                t.task_name,

                p.unique_code AS project_unique_code,
                p.name AS project_name,

                tl.unique_code AS task_list_unique_code,
                tl.name AS task_list_name,

                t.start_date,
                t.due_date,
                t.priority,
                t.status,
                t.percent_complete,

                e.unique_code AS owner_unique_code,
                CONCAT(e.first_name,' ',e.last_name) AS owner_name

            FROM tasks t

            LEFT JOIN projects p
                ON p.id = t.project_id

            LEFT JOIN task_lists tl
                ON tl.id = t.task_list_id

            LEFT JOIN employees e
                ON e.id = t.owner_id

            WHERE t.project_id = ?
            AND t.status <> 'closed'

            ORDER BY t.due_date ASC
        `, [projectId]);


        res.json({
            project,
            chart,
            team,
            overdue,
            active
        });


    } catch (err) {
        console.error(err);

        res.status(500).json({
            error: 'Failed to fetch dashboard data'
        });
    }
});


export default router;
