"use client";

import Link from "next/link";
import { Plus } from "lucide-react";

import useAuth from "@/hooks/useAuth";
import "@/styles/page-header.css";

type PageHeaderProps = {
  title: string;
  subtitle: string;
  breadcrumb: string;
  buttonText?: string;
  buttonLink?: string;
  showButton?: boolean;
};

export default function PageHeader({
  title,
  subtitle,
  breadcrumb,
  buttonText,
  buttonLink = "#",
  showButton = false,
}: PageHeaderProps) {
  const { user } = useAuth();

  return (
    <section className="page-header">
      <div className="page-header-top">
        <div>
          <div className="breadcrumb">
            Dashboard
            <span>/</span>
            {breadcrumb}
          </div>

          <h1>{title}</h1>

          <p>{subtitle}</p>
        </div>

        {showButton && user?.user_type === "admin" && (
          <Link
            href={buttonLink}
            className="page-header-btn"
          >
            <Plus size={18} />
            <span>{buttonText}</span>
          </Link>
        )}
      </div>
    </section>
  );
}