import { AppButtonStyleField } from "@/components/app-button-style-field";
import { appButtonAppearance } from "@/lib/app-button-style";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { Heart, ChevronRight } from "lucide-react";
import { getFavoritesSettings, saveFavoritesSettings } from "@/lib/favorites.functions";
import { FAVORITES_DEFAULTS, FavoritesSettings } from "@/lib/favorites";
import { SectionCard } from "@/components/section-card";
import { DisplayModeField } from "@/components/display-mode-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useShellHeader } from "@/components/shell-header-context";
import { cn } from "@/lib/utils";
export const Route = createFileRoute("/_authenticated/shops/$shopId/apps/favorites")({
  validateSearch: (s: Record<string, unknown>): { tab?: string } =>
    typeof s["tab"] === "string" ? { tab: s["tab"] } : {},
  head: () => ({
    meta: [
      { title: "Favorieten | Shoplabel" },
      {
        name: "description",
        content: "Beheer accountloze favorieten en deelbare productlijsten voor je webshop.",
      },
      { property: "og:title", content: "Favorieten | Shoplabel" },
      { property: "og:description", content: "Producten bewaren en delen zonder account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: FavoritesPage,
});
function FavoritesPage() {
  const { shopId } = Route.useParams();
  const { tab: rawTab } = Route.useSearch();
  const tab = ["settings", "display", "preview"].includes(rawTab ?? "") ? rawTab : "settings";
  const navigate = Route.useNavigate();
  const { setContent } = useShellHeader();
  const get = useServerFn(getFavoritesSettings),
    save = useServerFn(saveFavoritesSettings);
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: ["favorites-settings", shopId],
    queryFn: () => get({ data: { shopId } }),
  });
  const [settings, setSettings] = useState<z.infer<typeof FavoritesSettings>>(FAVORITES_DEFAULTS);
  const [active, setActive] = useState(false);
  const [edited, setEdited] = useState(false);
  useEffect(() => {
    if (query.data && !edited) {
      setActive(query.data.app?.enabled ?? false);
      setSettings({
        ...FAVORITES_DEFAULTS,
        ...((query.data.app?.settings as Partial<typeof FAVORITES_DEFAULTS>) ?? {}),
      });
    }
  }, [query.data, edited]);
  const mutation = useMutation({
    mutationFn: () => save({ data: { shopId, enabled: active, settings } }),
    onSuccess: () => {
      setEdited(false);
      qc.invalidateQueries({ queryKey: ["favorites-settings", shopId] });
      qc.invalidateQueries();
      toast.success("Favorieten opgeslagen");
      window.dispatchEvent(new Event("shoplabel:apps-changed"));
    },
    onError: (e) => toast.error(e.message),
  });
  useEffect(() => {
    setContent(
      <nav className="flex items-center gap-2 text-sm">
        <Heart className="size-4" />
        <Link to="/shops/$shopId/apps" params={{ shopId }}>
          Apps
        </Link>
        <ChevronRight className="size-4" />
        <span>Favorieten</span>
      </nav>,
    );
    return () => setContent(null);
  }, [shopId, setContent]);
  function update<K extends keyof typeof settings>(k: K, v: (typeof settings)[K]) {
    setEdited(true);
    setSettings((old) => ({ ...old, [k]: v }));
  }
  const tabs = [
    { id: "settings", label: "Instellingen" },
    { id: "display", label: "Weergave" },
    { id: "preview", label: "Live voorbeeld" },
  ];
  return (
    <div className="mx-auto max-w-6xl px-6 py-8 pb-28">
      <h1 className="text-3xl sm:text-4xl font-semibold">Favorieten</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Producten bewaren en delen, zonder account. Voor alle bezoekers van je webshop.
      </p>
      <div className="mt-6 flex gap-4 border-b border-border overflow-x-auto">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => navigate({ search: { tab: t.id }, replace: true })}
            className={cn(
              "py-3 text-sm font-medium border-b-2 whitespace-nowrap",
              tab === t.id ? "border-primary" : "border-transparent text-muted-foreground",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      {query.isPending ? (
        <p className="mt-6" role="status">
          Instellingen laden…
        </p>
      ) : query.error ? (
        <SectionCard className="mt-6 p-6">
          <p role="alert">{query.error.message}</p>
          <Button onClick={() => query.refetch()}>Opnieuw proberen</Button>
        </SectionCard>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="space-y-6">
            {tab === "settings" && (
              <>
                <SectionCard className="p-6 space-y-4">
                  <h2 className="font-semibold">App activeren</h2>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="favorites-active">{active ? "Actief" : "Uitgeschakeld"}</Label>
                    <Switch
                      id="favorites-active"
                      checked={active}
                      onCheckedChange={(v) => {
                        setActive(v);
                        setEdited(true);
                      }}
                    />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Neemt de Lightspeed-favorietenknop over voor alle bezoekers. De bestaande
                    accountlijst wordt niet geïmporteerd.
                  </p>
                </SectionCard>
                <SectionCard className="p-6 space-y-3">
                  <h2 className="font-semibold">Eén script voor alle apps</h2>
                  <p className="text-sm text-muted-foreground">
                    Geen extra script nodig. Activeer Favorieten en sla op. Het bestaande
                    Shoplabel-script laadt de app automatisch.
                  </p>
                  <Link className="text-sm underline" to="/shops/$shopId" params={{ shopId }}>
                    Bekijk de installatie bij je gekoppelde shop
                  </Link>
                </SectionCard>
                <SectionCard className="p-6 space-y-3">
                  <h2 className="font-semibold">Cookies & delen</h2>
                  <p className="text-sm text-muted-foreground">
                    Favorieten worden per browser onthouden. Cookies wissen geeft een nieuwe lijst.
                    Via Deel favorieten maakt de bezoeker een alleen-lezen momentopname; alleen
                    mensen met die link kunnen hem bekijken.
                  </p>
                </SectionCard>
              </>
            )}
            {tab === "display" && (
              <SectionCard className="p-6 space-y-5">
                <h2 className="font-semibold">Weergave & teksten</h2>
                <DisplayModeField
                  value={settings.displayMode}
                  onChange={(v) => update("displayMode", v)}
                />
                <div>
                  <Label htmlFor="favorites-title">Titel</Label>
                  <Input
                    id="favorites-title"
                    value={settings.title}
                    onChange={(e) => update("title", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="favorites-empty">Tekst bij lege lijst</Label>
                  <Textarea
                    id="favorites-empty"
                    value={settings.emptyText}
                    onChange={(e) => update("emptyText", e.target.value)}
                  />
                </div>
                <AppButtonStyleField value={settings.buttonStyle} color={settings.buttonColor} onChange={(value) => update("buttonStyle", value)} />
                <div>
                  <Label htmlFor="favorites-color">Knopkleur (optioneel)</Label>
                  <Input
                    id="favorites-color"
                    type="color"
                    value={settings.buttonColor}
                    onChange={(e) => update("buttonColor", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="favorites-page">Eigen favorietenpagina (optioneel)</Label>
                  <Input
                    id="favorites-page"
                    placeholder="/nl/favorieten/"
                    value={settings.pageUrl}
                    onChange={(e) => update("pageUrl", e.target.value)}
                  />
                  <p className="mt-2 text-sm text-muted-foreground">
                    Maak deze pagina eerst in je webshop. Plaats daar een element met
                    data-shoplabel-favorites, of gebruik het hoofdgedeelte van de pagina. Zonder
                    pagina opent de popup of het zijpaneel.
                  </p>
                </div>
              </SectionCard>
            )}
            {tab === "preview" && (
              <SectionCard className="p-6">
                <h2 className="font-semibold">Zo zien bezoekers hun favorieten</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Het voorbeeld toont een lege lijst. In de webshop verschijnen hier de echt
                  toegevoegde producten.
                </p>
              </SectionCard>
            )}
          </div>
          <SectionCard className="p-6 lg:sticky lg:top-24 self-start">
            <p className="text-xs uppercase tracking-wide text-muted-foreground mb-4">
              Live voorbeeld · {settings.displayMode === "drawer" ? "Zijpaneel" : "Popup"}
            </p>
            <div className="rounded-lg border border-border p-6">
              <Button type="button" className="mb-6 h-auto rounded-full py-3" style={appButtonAppearance(settings.buttonStyle, settings.buttonColor)}>Toevoegen aan favorieten</Button>
              <Heart className="size-6 mb-4 text-muted-foreground" />
              <h2 className="text-xl font-semibold">{settings.title}</h2>
              <p className="mt-4 text-sm text-muted-foreground">{settings.emptyText}</p>
              <Button
                disabled
                className="mt-6 h-auto py-3"
                style={{ backgroundColor: settings.buttonColor }}
              >
                Deel favorieten
              </Button>
            </div>
          </SectionCard>
        </div>
      )}
      <div className="fixed bottom-0 inset-x-0 lg:left-72 z-40 border-t border-border bg-background/95 px-6 py-3">
        <div className="mx-auto max-w-6xl flex justify-end">
          <Button
            className="h-auto py-3"
            disabled={query.isPending || !!query.error || mutation.isPending}
            onClick={() => mutation.mutate()}
          >
            {mutation.isPending ? "Opslaan…" : "Opslaan"}
          </Button>
        </div>
      </div>
    </div>
  );
}
