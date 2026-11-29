import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";
import { APP_CONFIG } from "@/lib/config";

interface ThemeToggleProps {
  className?: string;
  variant?: "header" | "floating" | "inline";
}

export function ThemeToggle({ className = "", variant = "header" }: ThemeToggleProps) {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const syncTheme = () => {
      try {
        const stored = localStorage.getItem(APP_CONFIG.backgroundAudio.storageKeyTheme);
        if (stored === "dark") {
          setTheme("dark");
          document.documentElement.classList.add("dark");
        } else {
          setTheme("light");
          document.documentElement.classList.remove("dark");
        }
      } catch {
        setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
      }
    };

    syncTheme();

    const handleCustomThemeChange = (event: Event) => {
      const detail = (event as CustomEvent<"light" | "dark">).detail;
      if (detail === "light" || detail === "dark") {
        setTheme(detail);
      } else {
        syncTheme();
      }
    };

    window.addEventListener("tamgiang-theme-change", handleCustomThemeChange);
    window.addEventListener("storage", syncTheme);
    return () => {
      window.removeEventListener("tamgiang-theme-change", handleCustomThemeChange);
      window.removeEventListener("storage", syncTheme);
    };
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);

    if (nextTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }

    try {
      localStorage.setItem(APP_CONFIG.backgroundAudio.storageKeyTheme, nextTheme);
    } catch {
      // ignore in incognito
    }

    window.dispatchEvent(new CustomEvent("tamgiang-theme-change", { detail: nextTheme }));
  };

  if (!mounted) {
    return (
      <div
        className={`flex size-9 items-center justify-center rounded-xl border border-[#DCD8EE] bg-white text-[#5B3FE0] dark:border-[#2D335E] dark:bg-[#191E3F] ${className}`}
        aria-hidden="true"
      >
        <Moon className="size-4" />
      </div>
    );
  }

  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`group relative flex size-9 items-center justify-center rounded-xl border transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3FE0] ${
        variant === "header"
          ? "border-[#DCD8EE] bg-white text-[#181F44] shadow-2xs hover:border-[#5B3FE0]/45 hover:bg-[#EAE8F5] dark:border-[#2D335E] dark:bg-[#191E3F] dark:text-[#EDEBF8] dark:hover:bg-[#232A5C]"
          : "border-border bg-card text-foreground hover:bg-muted"
      } ${className}`}
      title={
        isDark ? "Chuyển sang giao diện Sáng (Light Mode)" : "Chuyển sang giao diện Tối (Dark Mode)"
      }
      aria-label={isDark ? "Kích hoạt Light Mode" : "Kích hoạt Dark Mode"}
    >
      <span className="sr-only">{isDark ? "Giao diện sáng" : "Giao diện tối"}</span>
      {isDark ? (
        <Sun className="size-4 text-[#FBBF24] transition-transform duration-300 group-hover:rotate-45 group-hover:scale-110" />
      ) : (
        <Moon className="size-4 text-[#5B3FE0] transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110" />
      )}
    </button>
  );
}
