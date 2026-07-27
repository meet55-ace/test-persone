import type { Project } from "@/types/project";

export const projects: Project[] = [
  {
    id: 1,
    project_code: "PR-001",
    project_name: "Rooftech Hawkes Bay",
    owner_name: "Miraj Mor",

    tasks: {
      total: 12,
      percent_complete: 100,
    },

    start_date: "2026-07-01",
    end_date: "2026-12-31",

    status: "active",
  },

  {
    id: 2,
    project_code: "PR-002",
    project_name: "HRM System",

    owner_name: "Meet",

    tasks: {
      total: 20,
      percent_complete: 45,
    },

    start_date: "2026-05-01",
    end_date: "2026-10-15",

    status: "deactivated",
  },
];
