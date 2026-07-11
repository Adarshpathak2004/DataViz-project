import { useEffect } from "react";

// Shared dismiss behavior for every dialog-style modal in the app: click the
// backdrop or press Escape to close. Content clicks are stopped from
// bubbling so interacting with the dialog itself never triggers a close.
export function Modal({ onClose, children }) {
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4"
      onClick={onClose}
    >
      <div onClick={(e) => e.stopPropagation()}>{children}</div>
    </div>
  );
}
