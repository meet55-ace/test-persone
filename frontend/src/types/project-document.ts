export type ProjectDocument = {
  unique_code: string;
  file_name: string;
  file_path: string;
  mime_type: string | null;
  file_size: number | null;
  uploaded_at: string;

  source: "task" | "project";

  task_name: string | null;
  task_unique_code: string | null;

  uploaded_by_code: string | null;
  uploaded_by_name: string | null;
};