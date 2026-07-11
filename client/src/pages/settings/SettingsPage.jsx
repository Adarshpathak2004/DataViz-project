import { Link } from "react-router-dom";
import { ArrowLeft, Check, Moon, Sun } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { useTheme } from "@/hooks/useTheme";
import { APP_ROUTES } from "@/constants/appRoutes";
import { cn } from "@/utils/cn";

const THEME_OPTIONS = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
];

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <Link
        to={APP_ROUTES.dashboardHome}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back
      </Link>
      <h1 className="mt-3 text-2xl font-semibold text-foreground">Settings</h1>

      <Card className="mt-6 p-6">
        <h2 className="text-sm font-semibold text-foreground">Appearance</h2>
        <p className="mt-1 text-sm text-muted-foreground">Choose how DataViz looks on this device.</p>

        <div className="mt-4 grid grid-cols-2 gap-3">
          {THEME_OPTIONS.map((option) => {
            const isActive = theme === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setTheme(option.value)}
                className={cn(
                  "relative flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-colors",
                  isActive ? "border-primary bg-primary-wash" : "border-border hover:bg-muted"
                )}
              >
                {isActive && (
                  <span className="absolute right-2 top-2 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <Check className="size-3" aria-hidden="true" />
                  </span>
                )}
                <option.icon
                  className={cn("size-6", isActive ? "text-primary" : "text-muted-foreground")}
                  aria-hidden="true"
                />
                <span className={cn("text-sm font-medium", isActive ? "text-primary" : "text-foreground")}>
                  {option.label}
                </span>
              </button>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
