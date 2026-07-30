import { useEffect, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { BarChart3, CalendarDays, LayoutDashboard, Moon, Sun, User } from "lucide-react";
import { useWeatherStore } from "@/store/useWeatherStore";
import { SearchBar } from "./SearchBar";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", label: "Today", icon: LayoutDashboard },
  { to: "/forecast", label: "Forecast", icon: CalendarDays },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/profile", label: "Profile", icon: User },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const theme = useWeatherStore((s) => s.theme);
  const toggleTheme = useWeatherStore((s) => s.toggleTheme);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  return (
    <div className="min-h-screen bg-background">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto grid max-w-6xl grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3">
          <Link to="/" className="flex shrink-0 items-center gap-2" aria-label="AgriWeather Alert home">
            <span aria-hidden className="text-xl">
              🌾
            </span>
            <span className="hidden font-display text-base font-bold tracking-tight sm:block">
              AgriWeather
            </span>
          </Link>

          <div className="min-w-0">
            <SearchBar />
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-border bg-card transition-colors hover:bg-accent"
          >
            {theme === "dark" ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
          </button>
        </div>

        <nav aria-label="Primary" className="mx-auto hidden max-w-6xl gap-1 px-4 pb-2 sm:flex">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className={cn(
                "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                pathname === n.to
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent",
              )}
            >
              {n.label}
            </Link>
          ))}
        </nav>
      </header>

      <main id="main" className="mx-auto max-w-6xl px-4 pb-28 pt-5 sm:pb-12">
        {children}
      </main>

      {/* Mobile bottom navigation */}
      <nav
        aria-label="Primary mobile"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border/60 bg-background/90 backdrop-blur-xl sm:hidden"
      >
        <ul className="mx-auto grid max-w-md grid-cols-4">
          {NAV.map((n) => {
            const active = pathname === n.to;
            return (
              <li key={n.to}>
                <Link
                  to={n.to}
                  className={cn(
                    "flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors",
                    active ? "text-primary" : "text-muted-foreground",
                  )}
                >
                  <n.icon className={cn("h-5 w-5", active && "scale-110")} aria-hidden />
                  {n.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
