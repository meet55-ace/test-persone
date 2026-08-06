"use client";

import { useEffect, useRef } from "react";
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  AlignLeft,
  AlignCenter,
  AlignRight,
  List,
  ListOrdered,
  Link as LinkIcon,
  Trash2,
} from "lucide-react";

import "@/styles/wysiwyg-editor.css";

type Props = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
};

export default function WYSIWYGEditor({ value, onChange, placeholder, disabled = false }: Props) {
  const editorRef = useRef<HTMLDivElement>(null);

  // Sync value to editor innerHTML (only if it differs to prevent cursor jumping)
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value;
    }
  }, [value]);

  const handleInput = () => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const executeCommand = (command: string, argument: string = "") => {
    if (typeof window !== "undefined") {
      document.execCommand(command, false, argument);
      handleInput();
    }
  };

  const addLink = () => {
    if (typeof window !== "undefined") {
      const url = prompt("Enter URL:", "https://");
      if (url) {
        executeCommand("createLink", url);
      }
    }
  };

  return (
    <div className="wysiwyg-container" style={{ pointerEvents: disabled ? "none" : "auto" }}>
      {!disabled && (
        <div className="wysiwyg-toolbar">
          <button
            type="button"
            onClick={() => executeCommand("bold")}
            title="Bold"
            aria-label="Format Bold"
          >
            <Bold size={15} />
          </button>
          <button
            type="button"
            onClick={() => executeCommand("italic")}
            title="Italic"
            aria-label="Format Italic"
          >
            <Italic size={15} />
          </button>
          <button
            type="button"
            onClick={() => executeCommand("underline")}
            title="Underline"
            aria-label="Format Underline"
          >
            <Underline size={15} />
          </button>
          <button
            type="button"
            onClick={() => executeCommand("strikeThrough")}
            title="Strikethrough"
            aria-label="Format Strikethrough"
          >
            <Strikethrough size={15} />
          </button>

          <span className="wysiwyg-divider" />

          <button
            type="button"
            onClick={() => executeCommand("justifyLeft")}
            title="Align Left"
            aria-label="Align Left"
          >
            <AlignLeft size={15} />
          </button>
          <button
            type="button"
            onClick={() => executeCommand("justifyCenter")}
            title="Align Center"
            aria-label="Align Center"
          >
            <AlignCenter size={15} />
          </button>
          <button
            type="button"
            onClick={() => executeCommand("justifyRight")}
            title="Align Right"
            aria-label="Align Right"
          >
            <AlignRight size={15} />
          </button>

          <span className="wysiwyg-divider" />

          <button
            type="button"
            onClick={() => executeCommand("insertUnorderedList")}
            title="Bulleted List"
            aria-label="Insert Bulleted List"
          >
            <List size={15} />
          </button>
          <button
            type="button"
            onClick={() => executeCommand("insertOrderedList")}
            title="Numbered List"
            aria-label="Insert Numbered List"
          >
            <ListOrdered size={15} />
          </button>

          <span className="wysiwyg-divider" />

          <button
            type="button"
            onClick={addLink}
            title="Insert Link"
            aria-label="Insert Link"
          >
            <LinkIcon size={15} />
          </button>
          <button
            type="button"
            onClick={() => executeCommand("removeFormat")}
            title="Clear Formatting"
            aria-label="Clear Formatting"
          >
            <Trash2 size={15} />
          </button>
        </div>
      )}

      <div
        ref={editorRef}
        className="wysiwyg-editor"
        contentEditable={!disabled}
        onInput={handleInput}
        data-placeholder={placeholder}
        data-empty={!value || value === "<br>" || value === "<p><br></p>" || value === "<p></p>"}
        style={{
          minHeight: "150px",
          outline: "none",
          padding: "12px",
          background: disabled ? "#f8f9fa" : "#fff",
          color: disabled ? "#555" : "inherit",
        }}
      />
    </div>
  );
}
