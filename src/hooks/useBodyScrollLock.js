import { useEffect } from "react";

let lockCount = 0;

export function useBodyScrollLock(isLocked) {
  useEffect(() => {
    if (!isLocked) return;

    lockCount += 1;
    document.body.classList.add("overflow-hidden");

    return () => {
      lockCount = Math.max(0, lockCount - 1);
      if (lockCount === 0) {
        document.body.classList.remove("overflow-hidden");
      }
    };
  }, [isLocked]);
}
