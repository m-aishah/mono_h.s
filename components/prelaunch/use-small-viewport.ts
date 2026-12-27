import { useEffect } from "react";

/** Safari before 15.4 has no svh unit, and its vh reaches under the toolbar. */
export function useSmallViewport() {
  useEffect(() => {
    if (CSS.supports("height", "1svh")) return;
    const measure = () =>
      document.documentElement.style.setProperty(
        "--svh",
        `${window.innerHeight / 100}px`,
      );
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);
}
