import { useEffect } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { Navbar } from "./navbar";
import { Toaster } from "@/components/ui/sonner";

export function AppLayout() {
  const location = useLocation();
  const isMapPage = location.pathname === "/talents" || location.pathname === "/lieux";

  // Lazy-loaded pages mount after initial hash navigation, so scroll once the target appears.
  useEffect(() => {
    if (!location.hash) return;
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;

    const scrollToTarget = () => {
      const target = document.getElementById(id);
      if (!target) return false;
      target.scrollIntoView({ behavior: "auto", block: "start" });
      return true;
    };

    if (scrollToTarget()) return;
    const observer = new MutationObserver(() => {
      if (scrollToTarget()) observer.disconnect();
    });
    observer.observe(document.body, { childList: true, subtree: true });
    const timeout = window.setTimeout(() => observer.disconnect(), 3000);
    return () => {
      observer.disconnect();
      window.clearTimeout(timeout);
    };
  }, [location.pathname, location.hash]);

  return (
    <div className="flex min-h-[100dvh] flex-col overflow-x-clip">
      <Navbar />
      {/*
        Always use flex-1 flex flex-col so that children can use height 100% naturally.
        Also ALWAYS add pb-16 on mobile (md:pb-0) so that the content never gets hidden behind
        the fixed bottom-nav, even for map pages. The map page will just use the remaining space.
      */}
      <main className="flex flex-1 flex-col pb-16 md:pb-0 relative min-h-0">
        <Outlet />
      </main>
      {!isMapPage && (
        <footer className="hidden border-t border-white/10 py-3 md:block"
          style={{ background: "oklch(0.10 0.025 240 / 80%)" }}>
          <div className="mx-auto max-w-7xl px-4 text-center text-xs text-muted-foreground">
            BisoMapTech : Cartographie de la communauté tech congolaise
          </div>
        </footer>
      )}
      <Toaster position="bottom-right" />
    </div>
  );
}
