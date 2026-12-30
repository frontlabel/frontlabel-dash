import { createFileRoute } from "@tanstack/react-router";
export const Route = createFileRoute("/api/public/favorites")({
  server: {
    handlers: {
      OPTIONS: async ({ request }) =>
        (await import("@/lib/favorites.server")).handleFavorites(request),
      POST: async ({ request }) =>
        (await import("@/lib/favorites.server")).handleFavorites(request),
    },
  },
});
