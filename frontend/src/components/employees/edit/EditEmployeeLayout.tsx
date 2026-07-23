"use client";

type Props = {
    uniqueCode: string;
};

export default function EditEmployeeLayout({
    uniqueCode,
}: Props) {
    return (
        <div>
            <h2>Edit Employee</h2>

            <p>
                Employee Unique Code :
                {" "}
                {uniqueCode}
            </p>
        </div>
    );
}