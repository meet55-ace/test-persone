"use client";

import Link from "next/link";
import { Plus } from "lucide-react";

import useAuth from "@/hooks/useAuth";
import "@/styles/page-header.css";

type PageHeaderProps = {
  title?: string;
  subtitle?: string;
  stats?: React.ReactNode;

  breadcrumb?: string;
  breadcrumbLink?: string;
  currentPage?: string;

  buttonText?: string;
  buttonLink?: string;
  onButtonClick?: () => void;
  showButton?: boolean;
  extraAction?: React.ReactNode;
};
export default function PageHeader({
  title,
  // subtitle,
  stats,
  // breadcrumb,
  // breadcrumbLink,
  // currentPage,
  buttonText,
  buttonLink = "#",
  onButtonClick,
  showButton = false,
  extraAction,
}: PageHeaderProps) {
  const { user } = useAuth();

  return (
    <section className="page-header">
      <div className="page-header-top">
        <div className="page-header-left">
          <div className="page-header-title-row">
            {title && <h1>{title}</h1>}
          </div>
        </div>

        {stats && <div className="page-header-center">{stats}</div>}

        <div className="page-header-actions">
          {showButton && (user?.user_type === "admin" || user?.role === "admin") && (
            onButtonClick ? (
              <button
                type="button"
                onClick={onButtonClick}
                className="page-header-btn"
              >
                <Plus size={18} />
                <span>{buttonText}</span>
              </button>
            ) : (
              <Link
                href={buttonLink}
                className="page-header-btn"
              >
                <Plus size={18} />
                <span>{buttonText}</span>
              </Link>
            )
          )}

          {extraAction}
        </div>
      </div>
    </section>
  );
}