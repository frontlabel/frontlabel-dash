import { createFileRoute } from "@tanstack/react-router";
import { handleTargeting } from "@/lib/targeting.server";
export const Route = createFileRoute("/api/public/targeting")({ server: { handlers: { GET: ({ request }) => handleTargeting(request), OPTIONS: ({ request }) => handleTargeting(request) } } });
