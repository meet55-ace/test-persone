"use client";

import type { Employee, Department, Designation } from "@/types/employee";

import EmployeeHeader from "./EmployeeHeader";
import EmployeeSidebar from "./EmployeeSidebar";
import EmployeeOverview from "./EmployeeOverview";
// import EmployeeStats from "./EmployeeStats";

type Props = {
  employee: Employee;
  departments: Department[];
  designations: Designation[];
};

export default function EmployeeProfile({
  employee,
  departments,
  designations,
}: Props) {
  return (
    <>
      <EmployeeHeader employee={employee} />

      <div className="employee-view-layout">
        <EmployeeSidebar />

        <div className="employee-view-content">
          <EmployeeOverview
            employee={employee}
            departments={departments}
            designations={designations}
          />

          {/* <EmployeeStats /> */}
        </div>
      </div>
    </>
  );
}
