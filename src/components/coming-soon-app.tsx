import { Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { ChevronRight, Clock, LayoutGrid } from "lucide-react";
import { APP_TABS, getApp } from "@/lib/apps-catalog";
import { SectionCard } from "@/components/section-card";
import { useShellHeader } from "@/components/shell-header-context";
import { cn } from "@/lib/utils";

/** Lege opzet voor apps die nog niet gebouwd zijn: titel, tabbladen en verder niets. */
export function ComingSoonApp({
  shopId,
  slug,
  tab: rawTab,
}: {
  shopId: string;
  slug: string;
  tab?: string | undefined;
}) {
  const app = getApp(slug);
  const tabs = APP_TABS[slug] ?? [];
  const current = tabs.find((t) => t.id === rawTab) ?? tabs[0];
  const name = app?.name ?? "App";
  const { setContent } = useShellHeader();

  useEffect(() => {
    setContent(
      <nav className="flex min-w-0 items-center gap-2 text-sm">
        <LayoutGrid className="size-4 shrink-0 text-muted-foreground" />
        <Link
          to="/shops/$shopId/apps"
          params={{ shopId }}
          className="truncate text-foreground hover:underline"
        >
          Apps
        </Link>
        <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
        <span className="truncate text-foreground">{name}</span>
      </nav>,
    );
    return () => setContent(null);
  }, [shopId, name, setContent]);

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-4xl font-semibold text-foreground">{name}</h1>
        <span className="inline-flex items-center gap-1.5 rounded bg-muted px-2 py-1 text-xs font-medium text-muted-foreground">
          <Clock className="size-3.5" />
          Binnenkort
        </span>
      </div>
      {app?.tagline && <p className="mt-1 text-sm text-muted-foreground">{app.tagline}</p>}
      {app?.priceNote && (
        <p className="mt-2 text-sm font-medium text-foreground">{app.priceNote}</p>
      )}

      {tabs.length > 0 && (
        <div className="mt-6 flex gap-6 overflow-x-auto border-b border-border">
          {tabs.map((t) => (
            <Link
              key={t.id}
              to="/shops/$shopId/apps/$appSlug"
              params={{ shopId, appSlug: slug }}
              search={{ tab: t.id }}
              replace
              className={cn(
                "border-b-2 py-3 text-sm font-medium whitespace-nowrap",
                current?.id === t.id
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              {t.label}
            </Link>
          ))}
        </div>
      )}

      <SectionCard className="mt-6 p-6">
        <h2 className="text-base font-semibold text-foreground">{current?.label ?? name}</h2>
        <p className="mt-1 text-sm text-muted-foreground">Binnenkort beschikbaar.</p>
      </SectionCard>
    </div>
  );
}
