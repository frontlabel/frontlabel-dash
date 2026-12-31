import { appliesTo, normalizeTargeting } from "./targeting";
export interface TargetOption { id: string; title: string }
export interface TargetCredentials { apiKey: string; apiSecret: string; language: string }
export async function lightspeedTargetPage(credentials: TargetCredentials, kind: "products" | "categories", query: string, page: number) {
  const params = new URLSearchParams({ limit: "50", page: String(page) });
  if (query) params.set("title", query);
  const response = await fetch(`https://api.webshopapp.com/${encodeURIComponent(credentials.language)}/${kind}.json?${params}`, {
    headers: { Authorization: "Basic " + Buffer.from(`${credentials.apiKey}:${credentials.apiSecret}`).toString("base64"), Accept: "application/json" },
  });
  if (!response.ok) throw new Error("Producten en categorieën konden niet worden opgehaald. Controleer de shopverbinding.");
  const body = await response.json() as Record<string, unknown>;
  const rows = Array.isArray(body[kind]) ? body[kind] as Record<string, unknown>[] : [];
  return { options: rows.map(row => ({ id: String(row['id']), title: String(row['fulltitle'] || row['title'] || row['id']) })), more: rows.length === 50 };
}
export async function productCategoryIds(credentials: TargetCredentials, productId: string) {
  const ids: string[] = [];
  for (let page = 1; ; page++) {
    const response = await fetch(`https://api.webshopapp.com/${encodeURIComponent(credentials.language)}/categories/products.json?product=${encodeURIComponent(productId)}&limit=250&page=${page}`, {
      headers: { Authorization: "Basic " + Buffer.from(`${credentials.apiKey}:${credentials.apiSecret}`).toString("base64"), Accept: "application/json" },
    });
    if (!response.ok) throw new Error("Categorieën konden niet worden gecontroleerd");
    const body = await response.json() as { categoriesProducts?: Array<{ category?: { resource?: { id?: number } } }> };
    const rows = body.categoriesProducts ?? [];
    ids.push(...rows.flatMap(row => row.category?.resource?.id ? [String(row.category.resource.id)] : []));
    if (rows.length < 250) return ids;
  }
}
export async function handleTargeting(request: Request) {
  const origin = request.headers.get("Origin") ?? "";
  const headers: Record<string, string> = { "Content-Type": "application/json", "Cache-Control": "no-store", "Vary": "Origin", "Access-Control-Allow-Methods": "GET, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
  const json = (applies: boolean, status = 200) => new Response(JSON.stringify({ applies }), { status, headers });
  const { z } = await import("zod");
  const input = z.object({ shop_id: z.string().uuid(), product_id: z.string().regex(/^\d{1,20}$/), app_slug: z.literal("tile-calculator") }).safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!input.success) return json(false, 400);
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: shop, error } = await supabaseAdmin.from("shops").select("ecom_url,status,api_key,api_secret,api_language").eq("id", input.data.shop_id).maybeSingle();
  if (error) return json(false, 503);
  if (!shop || shop.status !== "connected" || !shop.ecom_url) return json(false, 404);
  if (!origin || origin !== new URL(shop.ecom_url).origin) return json(false, 403);
  headers["Access-Control-Allow-Origin"] = origin;
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  const { data: app, error: appError } = await supabaseAdmin.from("shop_apps").select("enabled,settings").eq("shop_id", input.data.shop_id).eq("app_slug", input.data.app_slug).maybeSingle();
  if (appError) return json(false, 503);
  if (!app?.enabled) return json(false, 403);
  const settings = app.settings as Record<string, unknown> | null;
  const targeting = normalizeTargeting(settings?.['targeting']);
  if (targeting.excludedProductIds.includes(input.data.product_id)) return json(false);
  if (targeting.mode === "all" || targeting.productIds.includes(input.data.product_id)) return json(true);
  if (!targeting.categoryIds.length) return json(false);
  if (!shop.api_key || !shop.api_secret) return json(false, 412);
  try {
    const categories = await productCategoryIds({ apiKey: shop.api_key, apiSecret: shop.api_secret, language: shop.api_language || "nl" }, input.data.product_id);
    return json(appliesTo(targeting, input.data.product_id, categories));
  } catch { return json(false, 502); }
}
