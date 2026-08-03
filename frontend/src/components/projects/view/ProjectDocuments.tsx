"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import toast from "react-hot-toast";

import {
  Search,
  Upload,
  FileText,
  Eye,
  Download,
  Trash2,
} from "lucide-react";

import {
  getProjectDocuments,
  deleteProjectDocument,
} from "@/lib/project";

import type { ProjectDocument } from "@/types/project-document";

import "@/styles/project-documents.css";

type Props = {
  projectCode: string;
  onUpload: () => void;
  refreshKey?: number;
};

export default function ProjectDocuments({
  projectCode,
  onUpload,
  refreshKey = 0,
}: Props) {
  const [documents, setDocuments] = useState<ProjectDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const loadDocuments = useCallback(async () => {
  try {
    setLoading(true);

    const response =
      await getProjectDocuments(projectCode);

    setDocuments(response);
  } catch (error) {
    console.error(error);

    toast.error("Failed to load documents.");
  } finally {
    setLoading(false);
  }
}, [projectCode]);

useEffect(() => {
  loadDocuments();
}, [loadDocuments, refreshKey]);

  const filteredDocuments = useMemo(() => {
    return documents.filter((doc) =>
      doc.file_name
        .toLowerCase()
        .includes(search.toLowerCase()),
    );
  }, [documents, search]);

  const handleDelete = async (
    documentCode: string,
  ) => {
    if (!window.confirm("Delete this document?")) {
      return;
    }

    try {
      await deleteProjectDocument(
        projectCode,
        documentCode,
      );

      toast.success(
        "Document deleted successfully.",
      );

      loadDocuments();
    } catch (error) {
      console.error(error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to delete document.",
      );
    }
  };

  if (loading) {
    return (
      <div className="project-documents-loading">
        Loading documents...
      </div>
    );
  }

  return (
    <div className="project-documents">
      <div className="project-documents-header">
        <div>
          <h2>Documents</h2>

          <p>
            Manage all project and task
            attachments in one place.
          </p>
        </div>

        <button
          type="button"
          className="project-upload-btn"
          onClick={onUpload}
        >
          <Upload size={18} />
          Upload Document
        </button>
      </div>

      <div className="project-documents-toolbar">
        <div className="project-document-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search documents..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
          />
        </div>
      </div>

      <div className="project-documents-table-wrapper">
        <table className="project-documents-table">
          <thead>
            <tr>
              <th>Document</th>
              <th>Source</th>
              <th>Task</th>
              <th>Uploaded By</th>
              <th>Uploaded On</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredDocuments.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="project-documents-empty"
                >
                  No documents found.
                </td>
              </tr>
            ) : (
              filteredDocuments.map((doc) => (
                <tr key={doc.unique_code}>
                  <td>
                    <div className="document-name">
                      <FileText size={18} />
                      {doc.file_name}
                    </div>
                  </td>

                  <td>
                    <span className="document-source-badge">
                      {doc.source === "task"
                        ? "Task"
                        : "Project"}
                    </span>
                  </td>

                  <td>{doc.task_name ?? "-"}</td>

                  <td>
                    {doc.uploaded_by_name ?? "-"}
                  </td>

                  <td>{doc.uploaded_at}</td>

                  <td>
                    <div className="document-actions">
                      <button
                        type="button"
                        title="View"
                        onClick={() =>
                          window.open(
                            `${process.env.NEXT_PUBLIC_API_URL}${doc.file_path}`,
                            "_blank",
                          )
                        }
                      >
                        <Eye size={16} />
                      </button>

                      <button
                        type="button"
                        title="Download"
                        onClick={() =>
                          window.open(
                            `${process.env.NEXT_PUBLIC_API_URL}${doc.file_path}`,
                            "_blank",
                          )
                        }
                      >
                        <Download size={16} />
                      </button>

                      <button
                        type="button"
                        title="Delete"
                        onClick={() =>
                          handleDelete(
                            doc.unique_code,
                          )
                        }
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}