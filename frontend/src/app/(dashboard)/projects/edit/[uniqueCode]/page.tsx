"use client";

import { useEffect, useState } from "react";

import { useParams, useRouter } from "next/navigation";

import PageHeader from "@/components/common/PageHeader";
import ProjectForm from "@/components/projects/ProjectForm";

import {
    getProject,
    updateProject,
} from "@/lib/project";

import type { ProjectFormData } from "@/types/project-form";

import "@/styles/project-form.css";

import toast from "react-hot-toast";

export default function EditProjectPage() {
    const router = useRouter();

    const { uniqueCode } = useParams<{
        uniqueCode: string;
    }>();

    const [loading, setLoading] = useState(false);
    const [pageLoading, setPageLoading] =
        useState(true);

    const [formData, setFormData] =
        useState<ProjectFormData>({
            name: "",
            description: "",
            owner_id: "",
            start_date: "",
            end_date: "",
        });

    useEffect(() => {
        async function fetchProject() {
            try {
                const project =
                    await getProject(uniqueCode);

                setFormData({
                    name: project.name,
                    description:
                        project.description ?? "",
                    owner_id:
                        project.owner_code ?? "",
                    start_date:
                        project.start_date,
                    end_date:
                        project.end_date,
                });
            } catch (error) {
                console.error(error);

                toast.error(
                    "Failed to load project.",
                );
            } finally {
                setPageLoading(false);
            }
        }

        fetchProject();
    }, [uniqueCode]);

    const handleChange = (
        event: React.ChangeEvent<
            | HTMLInputElement
            | HTMLTextAreaElement
            | HTMLSelectElement
        >,
    ) => {
        const { name, value } =
            event.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (
        event: React.FormEvent<HTMLFormElement>,
    ) => {
        event.preventDefault();

        try {
            setLoading(true);

            await updateProject(uniqueCode, {
                name: formData.name,
                description:
                    formData.description,
                owner_code:
                    formData.owner_id,
                start_date:
                    formData.start_date,
                end_date: formData.end_date,
            });

            toast.success(
                "Project updated successfully.",
            );

            router.push("/projects");
        } catch (error) {
            console.error(error);

            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to update project.",
            );
        } finally {
            setLoading(false);
        }
    };

    if (pageLoading) {
        return <div>Loading...</div>;
    }

    return (
        <main className="project-page">
            <div className="container-custom">
                <PageHeader
                    breadcrumb="Projects"
                    breadcrumbLink="/projects"
                    currentPage="Edit Project"
                    title="Edit Project"
                    subtitle="Update project details."
                />

                <ProjectForm
                    formData={formData}
                    loading={loading}
                    handleChange={handleChange}
                    handleSubmit={handleSubmit}
                    submitText="Update Project"
                />
            </div>
        </main>
    );
}