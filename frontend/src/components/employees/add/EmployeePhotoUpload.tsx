"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Plus } from "lucide-react";

import "@/styles/photo-upload.css";

type Props = {
    onChange: (file: File) => void;
};

export default function EmployeePhotoUpload({
    onChange,
}: Props) {
    const inputRef = useRef<HTMLInputElement>(null);

    const [preview, setPreview] = useState<string | null>(null);

    const handleFileChange = (
        event: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = event.target.files?.[0];

        if (!file) return;

        setPreview(URL.createObjectURL(file));

        onChange(file);
    };

    return (
        <div className="photo-upload">

            <div
                className="photo-preview"
                onClick={() => inputRef.current?.click()}
            >
                {preview ? (
                    <Image
                        src={preview}
                        alt="Employee"
                        fill
                        className="photo-image"
                    />
                ) : (
                    <Plus size={30} />
                )}
            </div>

            <div className="photo-content">

                <h4>Employee Photo</h4>

                <p>
                    PNG or JPG. Maximum file size 5 MB.
                </p>

                <button
                    type="button"
                    className="upload-btn"
                    onClick={() => inputRef.current?.click()}
                >
                    Upload Photo
                </button>

                <input
                    ref={inputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/jpg"
                    hidden
                    onChange={handleFileChange}
                />

            </div>

        </div>
    );
}