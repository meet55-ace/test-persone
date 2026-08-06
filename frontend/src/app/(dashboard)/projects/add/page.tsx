"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";

import PageHeader from "@/components/common/PageHeader";
import ProjectForm from "@/components/projects/ProjectForm";

import { addProject } from "@/lib/project";

import type { ProjectFormData } from "@/types/project-form";

import "@/styles/project-form.css";
import toast from "react-hot-toast";

export default function AddProjectPage() {
  const router = useRouter();

  const [formData, setFormData] = useState<ProjectFormData>({
    name: "",
    description: "",
    owner_id: "",
    start_date: "",
    end_date: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };


  const handleAssigneesChange = (codes: string[]) => {
    setFormData((prev) => ({
      ...prev,
      assignee_codes: codes,
      owner_id: codes[0] || "",
    }));
  };

  const handleDescriptionChange = (val: string) => {
    setFormData((prev) => ({
      ...prev,
      description: val,
    }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!formData.assignee_codes || formData.assignee_codes.length === 0) {
      toast.error("Please assign at least one employee.");
      return;
    }

    try {
      setLoading(true);

      await addProject({
        name: formData.name,
        description: formData.description,
        owner_code: formData.assignee_codes[0],
        assignee_codes: formData.assignee_codes,
        start_date: formData.start_date,
        end_date: formData.end_date,
      });

      toast.success("Project created successfully.");

      setTimeout(() => {
        router.push("/projects");
      }, 1000);
    } catch (error) {
      console.error("Failed to create project:", error);

      toast.error(
        error instanceof Error ? error.message : "Failed to create project.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="project-page">
      <div className="container-custom">
        <PageHeader
          breadcrumb="Projects"
          breadcrumbLink="/projects"
          currentPage="Add Project"
          title="Add Project"
          subtitle="Create a new project."
        />

        <ProjectForm
          formData={formData}
          handleChange={handleChange}
          handleAssigneesChange={handleAssigneesChange}
          handleDescriptionChange={handleDescriptionChange}
          handleSubmit={handleSubmit}
          loading={loading}
        />
      </div>
    </main>
  );
}
