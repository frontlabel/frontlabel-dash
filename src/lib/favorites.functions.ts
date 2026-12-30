import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { FavoritesSettings } from "./favorites";
import { z } from "zod";
const ShopId = z.object({ shopId: z.string().uuid() });
export const getFavoritesSettings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => ShopId.parse(d))
  .handler(async ({ data, context }) => {
    const { data: shop, error } = await context.supabase
      .from("shops")
      .select("id,owner_id,ecom_url")
      .eq("id", data.shopId)
      .maybeSingle();
    if (error || !shop || shop.owner_id !== context.userId) throw new Error("Shop niet gevonden");
    const result = await context.supabase
      .from("shop_apps")
      .select("enabled,settings")
      .eq("shop_id", shop.id)
      .eq("app_slug", "favorites")
      .maybeSingle();
    if (result.error) throw new Error(result.error.message);
    return { app: result.data, shopUrl: shop.ecom_url };
  });
export const saveFavoritesSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    ShopId.extend({ enabled: z.boolean(), settings: FavoritesSettings }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const { data: shop, error } = await context.supabase
      .from("shops")
      .select("id,owner_id,ecom_url")
      .eq("id", data.shopId)
      .maybeSingle();
    if (error || !shop || shop.owner_id !== context.userId) throw new Error("Shop niet gevonden");
    if (
      data.settings.pageUrl &&
      shop.ecom_url &&
      new URL(data.settings.pageUrl, shop.ecom_url).origin !== new URL(shop.ecom_url).origin
    )
      throw new Error("Gebruik een pagina binnen je eigen webshop");
    const result = await context.supabase
      .from("shop_apps")
      .upsert(
        { shop_id: shop.id, app_slug: "favorites", enabled: data.enabled, settings: data.settings },
        { onConflict: "shop_id,app_slug" },
      );
    if (result.error) throw new Error(result.error.message);
    return { ok: true };
  });
