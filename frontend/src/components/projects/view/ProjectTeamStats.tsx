"use client";

import type { TeamStatus } from "@/types/project-dashboard";

type Props = {
  members: TeamStatus[];
};

export default function ProjectTeamStats({ members }: Props) {
  return (
    <div className="dashboard-card">
      <div className="dashboard-card-header">
        <h3>Team Stats</h3>

        <span className="task-total">{members.length} Members</span>
      </div>

      <div className="team-stats-list">
        {members.length === 0 ? (
          <p className="empty-state">No team members found.</p>
        ) : (
          members.map((member) => (
            <div key={member.employee_id} className="team-member">
              <h4>{member.user_name}</h4>

              <div className="team-stats">
                <div>
                  <small>Open</small>

                  <strong>{member.tasks_all_open}</strong>
                </div>

                <div>
                  <small>Today</small>

                  <strong>{member.tasks_today}</strong>
                </div>

                <div>
                  <small>Overdue</small>

                  <strong>{member.tasks_overdue}</strong>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
