"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";

import PageHeader from "@/components/common/PageHeader";
import TaskForm from "@/components/tasks/TaskForm";

import useTask from "@/hooks/useTask";
import { taskToFormData } from "@/lib/taskFormUtils";
import { updateTask } from "@/lib/task";

import type { TaskFormData } from "@/types/task-form";

import "@/styles/tasks.css";
import "@/styles/task-form.css";

export default function EditTaskPage() {
  const params = useParams<{ uniqueCode: string }>();
  const uniqueCode = params.uniqueCode;
  const router = useRouter();

  const { task, loading: fetching, error } = useTask(uniqueCode);
const [saving, setSaving] = useState(false);

const [formData, setFormData] = useState<TaskFormData | null>(null);

useEffect(() => {
  if (!task) return;

  const next = taskToFormData(task);

  setFormData((prev) => {
    if (JSON.stringify(prev) === JSON.stringify(next)) {
      return prev;
    }

    return next;
  });
}, [task]);
  const handleFieldChange = (
    field: keyof TaskFormData,
    value: string | number,
  ) => {
    setFormData((prev) =>
      prev ? { ...prev, [field]: value } : prev,
    );
  };

  const handleAssigneesChange = (codes: string[]) => {
    setFormData((prev) =>
      prev ? { ...prev, assignee_codes: codes } : prev,
    );
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!formData) return;

    try {
      setSaving(true);

      await updateTask(uniqueCode, {
        task_name: formData.task_name,
        description: formData.description,
        task_list_code: formData.task_list_code || undefined,
        assignee_codes: formData.assignee_codes,
        start_date: formData.start_date || undefined,
        due_date: formData.due_date || undefined,
        priority: formData.priority,
        status: formData.status,
        percent_complete: formData.percent_complete,
      });

      toast.success("Task updated successfully.");

      setTimeout(() => {
        router.push(`/tasks/view/${uniqueCode}`);
      }, 800);
    } catch (error) {
      console.error("Failed to update task:", error);

      toast.error(
        error instanceof Error ? error.message : "Failed to update task.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (fetching) {
    return (
      <main className="task-page">
        <div className="container-custom">
          <div className="task-empty">Loading task...</div>
        </div>
      </main>
    );
  }

  if (error || !task || !formData) {
    return (
      <main className="task-page">
        <div className="container-custom">
          <PageHeader
            breadcrumb="Task Management / Edit"
            title="Edit Task"
            subtitle="Update task details."
          />

          <div className="task-empty">
            {error ?? "Task not found."}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="task-page">
      <div className="container-custom">
        <PageHeader
          breadcrumb="Task Management / Edit"
          title="Edit Task"
          subtitle="Update task details, assignees, and progress."
        />

        <TaskForm
          mode="edit"
          projectName={task.project_name}
          formData={formData}
          loading={saving}
          handleFieldChange={handleFieldChange}
          handleAssigneesChange={handleAssigneesChange}
          handleSubmit={handleSubmit}
        />
      </div>
    </main>
  );
}
