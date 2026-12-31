import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
export const getTargetOptions = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ shopId: z.string().uuid(), kind: z.enum(["products", "categories"]), query: z.string().max(100).default(""), page: z.number().int().min(1).max(100000).default(1) }))
  .handler(async ({ data, context }) => {
    const { data: shop, error } = await context.supabase.from("shops").select("api_key,api_secret,api_language").eq("id", data.shopId).eq("owner_id", context.userId).maybeSingle();
    if (error || !shop?.api_key || !shop.api_secret) throw new Error("De shopverbinding is niet beschikbaar.");
    const { lightspeedTargetPage } = await import("./targeting.server");
    return lightspeedTargetPage({ apiKey: shop.api_key, apiSecret: shop.api_secret, language: shop.api_language || "nl" }, data.kind, data.query, data.page);
  });
