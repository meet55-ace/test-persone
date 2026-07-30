"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import PageHeader from "@/components/common/PageHeader";
import TaskForm from "@/components/tasks/TaskForm";

import { createTask } from "@/lib/task";

import type { TaskFormData } from "@/types/task-form";

import "@/styles/tasks.css";
import "@/styles/task-form.css";

export default function AddTaskPage() {
  const router = useRouter();

  const [formData, setFormData] = useState<TaskFormData>({
    project_code: "",
    task_list_code: "",
    task_name: "",
    description: "",
    assignee_codes: [],
    start_date: "",
    due_date: "",
    priority: "none",
    status: "open",
    percent_complete: 0,
  });

  const [loading, setLoading] = useState(false);

  const handleFieldChange = (
    field: keyof TaskFormData,
    value: string | number,
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleAssigneesChange = (codes: string[]) => {
    setFormData((prev) => ({ ...prev, assignee_codes: codes }));
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!formData.project_code) {
      toast.error("Please select a project.");
      return;
    }

    try {
      setLoading(true);

      await createTask(formData.project_code, {
        task_name: formData.task_name,
        description: formData.description,
        task_list_code: formData.task_list_code || undefined,
        assignee_codes: formData.assignee_codes,
        start_date: formData.start_date || undefined,
        due_date: formData.due_date || undefined,
        priority: formData.priority,
        status: formData.status,
      });

      toast.success("Task created successfully.");

      setTimeout(() => {
        router.push("/tasks");
      }, 1000);
    } catch (error) {
      console.error("Failed to create task:", error);

      toast.error(
        error instanceof Error ? error.message : "Failed to create task.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="task-page">
      <div className="container-custom">
        <PageHeader
          breadcrumb="Task Management / Add"
          title="Add Task"
          subtitle="Create a task under any project and assign it to your team."
        />

        <TaskForm
          formData={formData}
          loading={loading}
          handleFieldChange={handleFieldChange}
          handleAssigneesChange={handleAssigneesChange}
          handleSubmit={handleSubmit}
        />
      </div>
    </main>
  );
}
