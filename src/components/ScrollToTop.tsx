
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const ScrollToTop = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const section = hash ? document.getElementById(hash.slice(1)) : null;
    if (!section) window.scrollTo(0, 0);

    // Wait for responsive components to finish mounting above the target.
    const frameId = window.requestAnimationFrame(() => {
      const focusTarget = section ?? document.querySelector<HTMLElement>("main, h1");
      if (!focusTarget) return;
      focusTarget.tabIndex = -1;
      focusTarget.focus({ preventScroll: true });
      section?.scrollIntoView({ behavior: "instant" });
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [pathname, hash]);

  return null;
};

export default ScrollToTop;
