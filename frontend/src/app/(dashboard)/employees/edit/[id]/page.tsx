"use client";

import { useParams } from "next/navigation";

import PageHeader from "@/components/common/PageHeader";

import useEmployee from "@/hooks/useEmployee";
import useDepartments from "@/hooks/useDepartments";
import useDesignations from "@/hooks/useDesignations";
import EditEmployeeLayout from "@/components/employees/edit/EditEmployeeLayout";

export default function EditEmployeePage() {
  const params = useParams();

  const uniqueCode = params.id as string;

  const { employee, loading } = useEmployee(uniqueCode);

  const { departments } = useDepartments();

  const { designations } = useDesignations(employee?.department_id || "");

  if (loading) {
    return <div className="container-custom">Loading...</div>;
  }

  if (!employee) {
    return <div className="container-custom">Employee not found.</div>;
  }

  return (
    <main className="employee-page">
      <div className="container-custom">
        <PageHeader
          breadcrumb="Employees / Edit"
          title="Edit Employee"
          subtitle="Update employee information."
        />

        <EditEmployeeLayout
          employee={employee}
          departments={departments}
          designations={designations}
        />
      </div>
    </main>
  );
}
