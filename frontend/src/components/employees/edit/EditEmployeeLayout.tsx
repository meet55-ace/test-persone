"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function EditEmployeeLayout() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/employees");
  }, [router]);
  return null;
}
