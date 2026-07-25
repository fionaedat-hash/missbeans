import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRoute,
} from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";

import appCss from "~/styles/app.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      {
        name: "description",
        content:
          "Discover exceptional coffee shops worth traveling for. A meticulously curated guide to beautiful cafes, specialty roasters, and spaces with genuine atmosphere.",
      },
      { title: "MissBean — Curated Coffee Guide" },
      { property: "og:title", content: "MissBean — Curated Coffee Guide" },
      {
        property: "og:description",
        content:
          "Discover exceptional coffee shops worth traveling for. A meticulously curated guide to beautiful cafes and specialty roasters.",
      },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      {
        rel: "preconnect",
        href: "https://fonts.googleapis.com",
      },
      {
        rel: "preconnect",
        href: "https://fonts.gstatic.com",
        crossOrigin: "anonymous",
      },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&display=swap",
      },
    ],
  }),
  notFoundComponent: () => <div>Page not found</div>,
  component: RootComponent,
});

function RootComponent() {
  return (
    <RootDocument>
      <SiteNav />
      <Outlet />
    </RootDocument>
  );
}

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function SiteNav() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler, { passive: true });
    // Check initial scroll position (in case page loads scrolled)
    handler();
    return () => window.removeEventListener("scroll", handler);
  }, []);

  return (
    <nav
      className={`fixed top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? "bg-cream/95 shadow-sm backdrop-blur-sm"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <a
          href="/"
          className="font-display text-xl font-semibold tracking-wide text-espresso"
        >
          MissBean
        </a>
        <div className="flex items-center gap-6 text-sm font-medium text-espresso/80">
          <a href="/discover" className="hover:text-espresso transition-colors">
            Discover
          </a>
          <a href="/map" className="hover:text-espresso transition-colors">
            Map
          </a>
          <a href="#" className="hover:text-espresso transition-colors">
            About
          </a>
          <a
            href="#"
            className="rounded-full border border-espresso/30 px-4 py-1.5 text-espresso hover:bg-espresso hover:text-cream transition-colors"
          >
            Sign In
          </a>
        </div>
      </div>
    </nav>
  );
}
