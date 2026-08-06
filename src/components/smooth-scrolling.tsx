"use client";
import { ReactNode, useEffect } from "react";
import { ReactLenis, useLenis } from "@studio-freight/react-lenis";
import { usePathname } from "next/navigation";

function ScrollToTop() {
  const pathname = usePathname();
  const lenis = useLenis();

  useEffect(() => {
    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, lenis]);

  return null;
}

export default function SmoothScrolling({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  // Lenis breaks nested overflow containers in the dashboard layout.
  // We disable it entirely on dashboard routes.
  if (pathname.startsWith("/dashboard")) {
    return <>{children}</>;
  }

  return (
    <ReactLenis root options={{ lerp: 0.1, duration: 1.5, smoothWheel: true }}>
      <ScrollToTop />
      {children as any}
    </ReactLenis>
  );
}
