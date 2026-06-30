import { useState, useEffect, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useStore } from "@/store/useStore";
import { ShortlistPanel } from "./ShortlistPanel";
import { Sun, Moon, Users, Compass } from "lucide-react";

interface LayoutProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
}

export function Layout({ children, title, subtitle }: LayoutProps) {
  const { lists, activeListId } = useStore();
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  
  // Theme state initialization
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("theme");
      if (saved === "dark" || saved === "light") return saved;
      return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    return "light";
  });

  // Apply theme to document element
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const activeList = lists[activeListId] || Object.values(lists)[0];
  const shortlistCount = activeList?.profiles.length || 0;

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text)] font-sans antialiased">
      {/* Navbar Header */}
      <header className="sticky top-0 z-30 w-full glass border-b border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group transition-transform duration-200">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[var(--accent)] to-[var(--accent-light)] flex items-center justify-center shadow-lg shadow-purple-500/25">
              <Compass className="w-5 h-5 text-white animate-pulse" />
            </div>
            <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-[var(--text-h)] via-[var(--accent)] to-[var(--accent-light)] bg-clip-text text-transparent">
              VibeSeeker
            </span>
          </Link>

          {/* Action buttons */}
          <div className="flex items-center gap-3">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] hover:bg-[var(--accent-bg)] hover:border-[var(--accent-border)] text-[var(--text)] hover:text-[var(--accent)] transition-all cursor-pointer"
            >
              {theme === "light" ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4" />
              )}
            </button>

            {/* Shortlist Manager Toggle Button */}
            <button
              onClick={() => setIsPanelOpen(true)}
              className="relative flex items-center gap-2 px-4 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] hover:bg-[var(--accent-bg)] hover:border-[var(--accent-border)] hover:border-purple-300 text-[var(--text-h)] transition-all cursor-pointer shadow-sm"
            >
              <Users className="w-4 h-4 text-[var(--accent-light)]" />
              <span className="hidden sm:inline font-semibold text-sm">Shortlists</span>
              {shortlistCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-gradient-to-r from-pink-500 to-rose-500 text-white font-black text-[10px] w-5 h-5 rounded-full flex items-center justify-center border border-[var(--bg)] animate-bounce">
                  {shortlistCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Page Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col items-stretch">
        {/* Page Hero/Header Section */}
        {(title || subtitle) && (
          <div className="mb-6 sm:mb-8 text-left space-y-1">
            {title && (
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--text-h)]">
                {title}
              </h1>
            )}
            {subtitle && (
              <p className="text-sm sm:text-base text-[var(--text)] opacity-80">
                {subtitle}
              </p>
            )}
          </div>
        )}

        {/* Page children */}
        <div className="flex-1">
          {children}
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full py-6 mt-12 border-t border-[var(--border)] bg-[var(--bg-card)]/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--text)] opacity-75">
          <p>© {new Date().getFullYear()} VibeSeeker Corp. All rights reserved.</p>
          <div className="flex gap-4">
            <Link to="/" className="hover:text-[var(--accent-light)] transition-colors">Search Creators</Link>
            <a href="mailto:support@vibeseeker.com" className="hover:text-[var(--accent-light)] transition-colors">Contact Support</a>
          </div>
        </div>
      </footer>

      {/* Slide-over shortlist panel */}
      <ShortlistPanel isOpen={isPanelOpen} onClose={() => setIsPanelOpen(false)} />
    </div>
  );
}
