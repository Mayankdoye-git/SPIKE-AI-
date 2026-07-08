"use client";

import { usePathname } from "next/navigation";

const appRoutes = ["/dashboard", "/resume", "/interview", "/ai-cover-letter", "/onboarding", "/profile"];

export default function AppFooter() {
  const pathname = usePathname();

  if (appRoutes.some((route) => pathname.startsWith(route))) {
    return null;
  }

  return (
    <footer className="bg-muted/50 py-12">
      <div className="container mx-auto px-4 text-center text-muted-foreground">
        <p>Made By Mayank</p>
      </div>
    </footer>
  );
}
