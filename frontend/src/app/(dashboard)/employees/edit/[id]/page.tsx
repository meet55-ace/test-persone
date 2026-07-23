"use client";

import { useParams } from "next/navigation";

export default function EditEmployeePage() {
    const { uniqueCode } = useParams();

    return (
        <div>
            Edit Employee : {uniqueCode}
        </div>
    );
}