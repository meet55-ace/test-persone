"use client";

import TaskManager from "@/components/tasks/TaskManager";

type Props = {
  uniqueCode: string;
};

export default function ProjectTasks({
  uniqueCode,
}: Props) {
  return (
    <TaskManager
      projectCode={uniqueCode}
      lockProject
    />
  );
}