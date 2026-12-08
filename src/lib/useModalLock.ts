"use client";

import { useEffect } from "react";

export function useModalLock(isOpen: boolean, onClose?: () => void) {
  useEffect(() => {
    if (!isOpen) return;

    const currentCount = Number(document.body.dataset.modalCount || "0") + 1;
    document.body.dataset.modalCount = String(currentCount);
    document.body.dataset.scrollLocked = "true";
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && onClose) {
        e.stopPropagation();
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      const remaining = Math.max(
        0,
        Number(document.body.dataset.modalCount || "1") - 1
      );
      document.body.dataset.modalCount = String(remaining);
      if (remaining === 0) {
        delete document.body.dataset.scrollLocked;
        document.body.style.overflow = "";
        document.documentElement.style.overflow = "";
      }
    };
  }, [isOpen, onClose]);
}
