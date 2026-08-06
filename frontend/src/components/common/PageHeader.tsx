"use client";

import Link from "next/link";
import { Plus } from "lucide-react";

import useAuth from "@/hooks/useAuth";
import "@/styles/page-header.css";

type PageHeaderProps = {
  title?: string;
  subtitle?: string;

  breadcrumb: string;
  breadcrumbLink?: string;
  currentPage?: string;

  buttonText?: string;
  buttonLink?: string;
  onButtonClick?: () => void;
  showButton?: boolean;
};
export default function PageHeader({
  title,
  subtitle,
  breadcrumb,
  breadcrumbLink,
  currentPage,
  buttonText,
  buttonLink = "#",
  onButtonClick,
  showButton = false,
}: PageHeaderProps) {
  const { user } = useAuth();

  return (
    <section className="page-header">
      <div className="page-header-top">
        <div>
          <div className="breadcrumb">
            <Link href="/dashboard">Dashboard</Link>

            <span>/</span>

            {breadcrumbLink ? (
              <Link href={breadcrumbLink}>
                {breadcrumb}
              </Link>
            ) : (
              <span>{breadcrumb}</span>
            )}

            {currentPage && (
              <>
                <span>/</span>
                <span>{currentPage}</span>
              </>
            )}
          </div>

          {title && <h1>{title}</h1>}

          {subtitle && <p>{subtitle}</p>}
        </div>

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
      </div>
    </section>
  );
}