import { createFileRoute } from "@tanstack/react-router";
import { ComingSoonApp } from "@/components/coming-soon-app";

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

function ReviewsPage() {
  const { shopId } = Route.useParams();
  const { tab } = Route.useSearch();
  return <ComingSoonApp shopId={shopId} slug="reviews" tab={tab} />;
}
