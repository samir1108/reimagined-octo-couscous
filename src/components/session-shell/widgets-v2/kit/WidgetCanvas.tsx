import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Canvas/R3F mount for bespoke visual widgets (breath orb, trataka, nidra).
 * Reports whether the stage is on-screen and the tab is visible so animations
 * can pause off-screen, and falls back to active in environments without
 * IntersectionObserver.
 */
export function WidgetCanvas({
  ariaLabel,
  className,
  children,
}: {
  ariaLabel: string;
  className?: string;
  children: (active: boolean) => ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [onscreen, setOnscreen] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const update = () => setTabVisible(document.visibilityState !== "hidden");
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => setOnscreen(entries.some((entry) => entry.isIntersecting)),
      { threshold: 0.05 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} role="img" aria-label={ariaLabel} className={cn("relative overflow-hidden", className)}>
      {children(onscreen && tabVisible)}
    </div>
  );
}
