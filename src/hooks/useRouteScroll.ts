import { useEffect, useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/**
 * Route-change scroll management for the signed-in shell.
 *
 * React Router keeps the browser's scroll position across navigations, so a
 * tab switch from halfway down one screen opened the next screen halfway down
 * too. This hook resets new navigations to the top and restores the previous
 * position on back/forward. Query-string changes on the same pathname (search
 * filters, deep links) are deliberately ignored so typing does not jump.
 */
const scrollPositions = new Map<string, number>();

export function useRouteScroll(): void {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const currentKey = useRef(pathname);

  useEffect(() => {
    const onScroll = () => {
      scrollPositions.set(currentKey.current, window.scrollY);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useLayoutEffect(() => {
    currentKey.current = pathname;
    if (navigationType === "POP") {
      const restored = scrollPositions.get(pathname) ?? 0;
      window.scrollTo({ top: restored, behavior: "instant" as ScrollBehavior });
    } else {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }
  }, [pathname, navigationType]);
}
