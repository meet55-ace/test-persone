"use client";

const members = [
  {
    unique_code: "1",
    name: "Meet Padaliya",
    assigned: 14,
    completed: 11,
  },
  {
    unique_code: "2",
    name: "Riya Patel",
    assigned: 11,
    completed: 6,
  },
  {
    unique_code: "3",
    name: "Jay Shah",
    assigned: 8,
    completed: 8,
  },
  {
    unique_code: "4",
    name: "Harsh Patel",
    assigned: 10,
    completed: 7,
  },
];

export default function ProjectTeamStats() {
  return (
    <div className="dashboard-card">
      <div className="dashboard-card-header">
        <h3>Team Stats</h3>

        <span className="task-total">
          {members.length} Members
        </span>
      </div>

      <div className="team-stats-list">
        {members.map((member) => {
          const pending =
            member.assigned - member.completed;

          return (
            <div
              key={member.unique_code}
              className="team-member"
            >
              <h4>{member.name}</h4>

              <div className="team-stats">
                <div>
                  <small>Assigned</small>
                  <strong>{member.assigned}</strong>
                </div>

                <div>
                  <small>Completed</small>
                  <strong>{member.completed}</strong>
                </div>

                <div>
                  <small>Pending</small>
                  <strong>{pending}</strong>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}