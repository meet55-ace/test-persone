"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function EditEmployeePage() {
    const router = useRouter();
    useEffect(() => {
        router.replace("/employees");
    }, [router]);
    return null;
}
