// ============================================================
// LIFE V1 — route layout.
// Every LIFE screen renders its own LifeShell (header + section nav),
// so this layout only has to provide the mount point for child routes.
// It used to render LifeHome directly, which silently broke every nested
// route because there was no <Outlet />.
// ============================================================

import { Outlet } from "react-router-dom";

export default function LifeLayout() {
  return (
    <div className="relative min-h-[calc(100dvh-3.5rem)]">
      <Outlet />
    </div>
  );
}