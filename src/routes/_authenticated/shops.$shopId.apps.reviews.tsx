import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { Star, ChevronRight, Clock } from "lucide-react";
import { APP_TABS } from "@/lib/apps-catalog";
import { SectionCard } from "@/components/section-card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useShellHeader } from "@/components/shell-header-context";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/shops/$shopId/apps/reviews")({
  validateSearch: (s: Record<string, unknown>): { tab?: string } =>
    typeof s["tab"] === "string" ? { tab: s["tab"] } : {},
  head: () => ({
    meta: [
      { title: "Reviews | Shoplabel" },
      {
        name: "description",
        content: "Vraag reviews aan voor je producten en je shop. Binnenkort beschikbaar.",
      },
      { property: "og:title", content: "Reviews | Shoplabel" },
      { property: "og:description", content: "Reviews aanvragen voor producten en je shop." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ReviewsPage,
});

const TABS = APP_TABS["reviews"] ?? [];

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}

function Toggle({ id, label }: { id: string; label: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <Label htmlFor={id}>{label}</Label>
      <Switch id={id} disabled />
    </div>
  );
}

function ReviewsPage() {
  const { shopId } = Route.useParams();
  const { tab: rawTab } = Route.useSearch();
  const tab = TABS.some((t) => t.id === rawTab) ? rawTab : "overview";
  const navigate = Route.useNavigate();
  const { setContent } = useShellHeader();

  useEffect(() => {
    setContent(
      <nav className="flex items-center gap-2 text-sm">
        <Star className="size-4" />
        <Link to="/shops/$shopId/apps" params={{ shopId }}>
          Apps
        </Link>
        <ChevronRight className="size-4" />
        <span>Reviews</span>
      </nav>,
    );
    return () => setContent(null);
  }, [shopId, setContent]);

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <h1 className="text-2xl font-bold">Reviews</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Vraag klanten na hun aankoop om een review over hun producten en over je shop.
      </p>

      <div
        role="status"
        className="mt-6 flex items-start gap-3 rounded-lg border border-border bg-muted px-4 py-3 text-sm"
      >
        <Clock className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
        <p>
          <span className="font-semibold">Binnenkort beschikbaar</span> – deze app is nog in
          ontwikkeling. Je ziet hier alvast de opzet; er wordt nog niets opgeslagen of verstuurd.
        </p>
      </div>

      <div className="mt-6 flex gap-4 overflow-x-auto border-b border-border">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => navigate({ search: { tab: t.id }, replace: true })}
            className={cn(
              "border-b-2 py-3 text-sm font-medium whitespace-nowrap",
              tab === t.id ? "border-primary" : "border-transparent text-muted-foreground",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-6 space-y-6">
        {tab === "overview" && (
          <>
            <div className="grid gap-6 sm:grid-cols-3">
              {["Verstuurde uitnodigingen", "Ontvangen reviews", "Gemiddelde score"].map((l) => (
                <SectionCard key={l} className="p-6">
                  <p className="text-sm text-muted-foreground">{l}</p>
                  <p className="mt-2 text-3xl font-semibold">–</p>
                </SectionCard>
              ))}
            </div>
            <SectionCard className="p-6">
              <h2 className="font-semibold">Laatste reviews</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Nog geen reviews. Zodra de app beschikbaar is, verschijnen ze hier.
              </p>
            </SectionCard>
          </>
        )}

        {tab === "products" && (
          <SectionCard className="space-y-5 p-6">
            <div>
              <h2 className="font-semibold">Productreviews</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Vraag klanten na aankoop om een review per gekocht product.
              </p>
            </div>
            <Toggle id="reviews-products-on" label="Productreviews aanvragen" />
            <Field id="reviews-products-days" label="Aantal dagen na bestelling">
              <Input id="reviews-products-days" type="number" placeholder="7" disabled />
            </Field>
            <Toggle id="reviews-products-stars" label="Sterren (1 t/m 5)" />
            <Toggle id="reviews-products-text" label="Tekst" />
            <Toggle id="reviews-products-photo" label="Foto uploaden" />
          </SectionCard>
        )}

        {tab === "shop" && (
          <SectionCard className="space-y-5 p-6">
            <div>
              <h2 className="font-semibold">Shopreviews</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Vraag klanten om een review over je shop: service, levering en bestelgemak.
              </p>
            </div>
            <Toggle id="reviews-shop-on" label="Shopreviews aanvragen" />
            <Field id="reviews-shop-days" label="Aantal dagen na bestelling">
              <Input id="reviews-shop-days" type="number" placeholder="7" disabled />
            </Field>
            <Toggle id="reviews-shop-stars" label="Sterren (1 t/m 5)" />
            <Toggle id="reviews-shop-text" label="Tekst" />
          </SectionCard>
        )}

        {tab === "email" && (
          <div className="grid gap-6 lg:grid-cols-2">
            <SectionCard className="space-y-5 p-6">
              <h2 className="font-semibold">E-mail uitnodiging</h2>
              <Field id="reviews-email-subject" label="Onderwerp">
                <Input
                  id="reviews-email-subject"
                  placeholder="Wat vond je van je bestelling?"
                  disabled
                />
              </Field>
              <Field id="reviews-email-body" label="Tekst">
                <Textarea
                  id="reviews-email-body"
                  rows={6}
                  placeholder="Bedankt voor je bestelling! We horen graag wat je ervan vindt."
                  disabled
                />
              </Field>
            </SectionCard>
            <SectionCard className="self-start p-6">
              <p className="mb-4 text-xs tracking-wide text-muted-foreground uppercase">
                Voorbeeld
              </p>
              <div className="rounded-lg border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
                Hier komt het voorbeeld van de e-mail.
              </div>
            </SectionCard>
          </div>
        )}

        {tab === "settings" && (
          <SectionCard className="space-y-4 p-6">
            <div>
              <h2 className="font-semibold">Welke reviews wil je aanvragen?</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Kies straks of je reviews vraagt voor producten, voor je shop, of voor allebei.
              </p>
            </div>
            <fieldset disabled className="space-y-3">
              <legend className="sr-only">Soort reviews</legend>
              {["Productreviews", "Shopreviews", "Beide"].map((l) => (
                <label key={l} className="flex items-center gap-3 text-sm text-muted-foreground">
                  <input type="radio" name="reviews-kind" className="size-4" />
                  {l}
                </label>
              ))}
            </fieldset>
          </SectionCard>
        )}
      </div>
    </div>
  );
}
