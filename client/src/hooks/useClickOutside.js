import { useEffect } from "react";

export function useClickOutside(ref, onOutside, active = true) {
  useEffect(() => {
    if (!active) return;

    function handlePointerDown(event) {
      if (ref.current && !ref.current.contains(event.target)) {
        onOutside();
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [ref, onOutside, active]);
}
