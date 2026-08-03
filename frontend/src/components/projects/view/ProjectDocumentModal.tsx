"use client";

import { useEffect, useState } from "react";

import { Upload, X, FileText } from "lucide-react";

import toast from "react-hot-toast";
import { uploadProjectDocuments } from "@/lib/project";
import "@/styles/project-document-modal.css";

type Props = {
    open: boolean;
    projectCode: string;
    onClose: () => void;
    onUploaded: () => void;
};

export default function ProjectDocumentModal({
    open,
    projectCode,
    onClose,
    onUploaded,
}: Props) {
    const [files, setFiles] = useState<File[]>([]);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!open) {
            setFiles([]);
            return;
        }

        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                onClose();
            }
        };

        window.addEventListener("keydown", handleEscape);

        return () =>
            window.removeEventListener(
                "keydown",
                handleEscape,
            );
    }, [open, onClose]);

    if (!open) {
        return null;
    }

    const handleFiles = (fileList: FileList | null) => {
        if (!fileList) return;

        setFiles((prev) => {
            const newFiles = Array.from(fileList);

            const merged = [...prev];

            newFiles.forEach((file) => {
                const exists = merged.some(
                    (f) =>
                        f.name === file.name &&
                        f.size === file.size,
                );

                if (!exists) {
                    merged.push(file);
                }
            });

            return merged;
        });
    };

    const removeFile = (index: number) => {
        setFiles((prev) =>
            prev.filter((_, i) => i !== index),
        );
    };

    const handleUpload = async () => {
        if (files.length === 0) {
            toast.error("Please select at least one file.");
            return;
        }

        try {
            setSaving(true);

            await uploadProjectDocuments(
                projectCode,
                files,
            );

            toast.success(
                "Documents uploaded successfully.",
            );

            setFiles([]);

            onUploaded();
        } catch (error) {
            console.error(error);

            toast.error(
                error instanceof Error
                    ? error.message
                    : "Upload failed."
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="project-document-modal">
            <div
                className="project-document-overlay"
                onClick={onClose}
            />

            <div className="project-document-content">
                <div className="project-document-header">
                    <div>
                        <h2>Upload Documents</h2>

                        <span>
                            Upload project level documents
                        </span>
                    </div>

                    <button
                        type="button"
                        className="project-document-close"
                        onClick={onClose}
                    >
                        <X size={18} />
                    </button>
                </div>

                <div className="project-document-body">
                    <label className="project-upload-box">
                        <Upload size={44} />

                        <h4>Select Files</h4>

                        <p>
                            Click anywhere here to choose one or more files.
                        </p>

                        <input
                            type="file"
                            multiple
                            accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.png,.jpg,.jpeg,.gif,.webp,.zip,.rar"
                            onChange={(e) => handleFiles(e.target.files)}
                        />
                    </label>

                    {files.length > 0 && (
                        <div className="project-selected-files">
                            <h4>
                                Selected Files ({files.length})
                            </h4>

                            <div className="project-files-list">
                                {files.map((file, index) => (
                                    <div
                                        key={index}
                                        className="project-file-item"
                                    >
                                        <div className="project-file-info">
                                            <FileText size={18} />

                                            <div>
                                                <strong>
                                                    {file.name}
                                                </strong>

                                                <span>
                                                    {(
                                                        file.size /
                                                        1024 /
                                                        1024
                                                    ).toFixed(2)}
                                                    MB
                                                </span>
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            className="project-remove-file"
                                            onClick={() =>
                                                removeFile(index)
                                            }
                                        >
                                            <X size={16} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <div className="project-document-footer">
                    <button
                        type="button"
                        className="task-secondary-button"
                        onClick={onClose}
                        disabled={saving}
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        className="task-add-button"
                        onClick={handleUpload}
                        disabled={
                            saving || files.length === 0
                        }
                    >
                        {saving
                            ? "Uploading..."
                            : "Upload Documents"}
                    </button>
                </div>
            </div>
        </div>
    );
}