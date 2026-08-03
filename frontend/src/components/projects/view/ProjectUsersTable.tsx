"use client";

import { useEffect, useMemo, useState } from "react";

import { getProjectUsers } from "@/lib/project";

import type { ProjectUser } from "@/types/project";
import { Search } from "lucide-react";

type Props = {
    projectCode: string;
};

export default function ProjectUsersTable({
    projectCode,
}: Props) {
    const [users, setUsers] = useState<ProjectUser[]>([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");

    useEffect(() => {
        async function fetchUsers() {
            try {
                const response = await getProjectUsers(projectCode);

                setUsers(response);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        }

        fetchUsers();
    }, [projectCode]);

    const filteredUsers = useMemo(() => {
        return users.filter((user) =>
            `${user.user_name} ${user.email_id}`
                .toLowerCase()
                .includes(search.toLowerCase()),
        );
    }, [users, search]);

    if (loading) {
        return <div>Loading users...</div>;
    }

    return (


        <div className="project-users">
            <div className="project-users-toolbar">
                <div className="project-users-search">
                    <Search size={18} />

                    <input
                        type="text"
                        placeholder="Search users..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            <div className="project-users-table-wrapper">
                <table className="project-users-table">
                    <thead>
                        <tr>
                            <th>User Name</th>
                            <th>Email</th>
                            <th>Project Role</th>
                            <th>Portal Role</th>
                            <th>Role</th>
                        </tr>
                    </thead>

                    <tbody>
                        {filteredUsers.length > 0 ? (
                            filteredUsers.map((user) => (
                                <tr key={user.employee_code}>
                                    <td className="name">
                                        {user.user_name}
                                    </td>

                                    <td>
                                        {user.email_id}
                                    </td>

                                    <td>
                                        <span className="role-badge">
                                            {user.project_role}
                                        </span>
                                    </td>

                                    <td>
                                        <span className="portal-role-badge">
                                            {user.portal_role}
                                        </span>
                                    </td>

                                    <td>
                                        {user.role}
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td
                                    colSpan={5}
                                    className="project-users-empty"
                                >
                                    No users found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}