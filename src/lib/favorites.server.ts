import { FavoritesRequest, safeProductUrl, snapshotIds } from "./favorites";
import { createHash, randomBytes } from "node:crypto";
import { supabaseAdmin as db } from "@/integrations/supabase/client.server";
const hash = (s: string) => createHash("sha256").update(s).digest("hex");
function check(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}
export async function handleFavorites(request: Request) {
  const origin = request.headers.get("Origin") ?? "";
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
    Vary: "Origin",
    "X-Robots-Tag": "noindex, nofollow",
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };
  const json = (data: unknown, status = 200) =>
    new Response(JSON.stringify(data), { status, headers });
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (Number(request.headers.get("Content-Length") ?? 0) > 10000)
    return json({ error: "Aanvraag te groot" }, 413);
  let raw: unknown;
  try {
    const text = await request.text();
    if (text.length > 10000) return json({ error: "Aanvraag te groot" }, 413);
    raw = JSON.parse(text);
  } catch {
    return json({ error: "Ongeldige aanvraag" }, 400);
  }
  const parsed = FavoritesRequest.safeParse(raw);
  if (!parsed.success) return json({ error: "Ongeldige aanvraag" }, 400);
  const input = parsed.data;
  try {
    const { data: shop, error: shopError } = await db
      .from("shops")
      .select("id,ecom_url,shop_domain,api_key,api_secret,api_language,status")
      .eq("id", input.shop_id)
      .maybeSingle();
    check(shopError);
    if (!shop || shop.status !== "connected" || !shop.ecom_url)
      return json({ error: "Shop niet beschikbaar" }, 404);
    if (origin !== new URL(shop.ecom_url).origin)
      return json({ error: "Deze webshop heeft geen toegang" }, 403);
    const { data: app, error: appError } = await db
      .from("shop_apps")
      .select("enabled")
      .eq("shop_id", shop.id)
      .eq("app_slug", "favorites")
      .maybeSingle();
    check(appError);
    if (!app?.enabled) return json({ error: "Favorieten is niet actief" }, 403);
    async function product(id: string) {
      if (!shop?.api_key || !shop.api_secret) throw new Error("Lightspeed-verbinding ontbreekt");
      const res = await fetch(
        `https://api.webshopapp.com/${encodeURIComponent(shop.api_language || "nl")}/products/${id}.json`,
        {
          headers: {
            Authorization:
              "Basic " + Buffer.from(`${shop.api_key}:${shop.api_secret}`).toString("base64"),
            Accept: "application/json",
          },
        },
      );
      if (res.status === 404)
        return {
          id,
          title: "Product niet meer beschikbaar",
          image: null,
          price: null,
          url: shop.ecom_url,
          available: false,
        };
      if (!res.ok) {
        console.error("Lightspeed favorieten", res.status, await res.text());
        throw new Error("Producten konden niet worden opgehaald");
      }
      const body = (await res.json()) as { product?: Record<string, unknown> };
      const p = body.product;
      if (!p || p.isVisible === false)
        return {
          id,
          title: "Product niet meer beschikbaar",
          image: null,
          price: null,
          url: shop.ecom_url,
          available: false,
        };
      const image = p.image as { src?: string } | undefined;
      const price =
        typeof p.priceIncl === "number"
          ? p.priceIncl
          : typeof p.price === "number"
            ? p.price
            : null;
      return {
        id,
        title: String(p.fulltitle || p.title || "Product"),
        image: image?.src && /^https:\/\//.test(image.src) ? image.src : null,
        price,
        url: safeProductUrl(p.url, shop.ecom_url!),
        available: true,
      };
    }
    async function products(ids: string[]) {
      const result = [];
      for (let i = 0; i < ids.length; i += 4)
        result.push(...(await Promise.all(ids.slice(i, i + 4).map(product))));
      return result;
    }
    if (input.action === "shared") {
      const { data: share, error } = await db
        .from("favorite_shares")
        .select("product_ids")
        .eq("shop_id", shop.id)
        .eq("token_hash", hash(input.share_token!))
        .maybeSingle();
      check(error);
      if (!share) return json({ error: "Deze gedeelde lijst bestaat niet" }, 404);
      return json({
        products: await products(
          snapshotIds((share.product_ids as string[]).filter((id) => /^\d{1,20}$/.test(id))),
        ),
        shared: true,
      });
    }
    const tokenHash = hash(input.token!);
    let { data: list, error: listError } = await db
      .from("favorite_lists")
      .select("id")
      .eq("shop_id", shop.id)
      .eq("token_hash", tokenHash)
      .maybeSingle();
    check(listError);
    if (!list) {
      const created = await db
        .from("favorite_lists")
        .upsert({ shop_id: shop.id, token_hash: tokenHash }, { onConflict: "shop_id,token_hash" })
        .select("id")
        .single();
      check(created.error);
      list = created.data;
    }
    if (!list) throw new Error("Lijst kon niet worden geopend");
    if (input.action === "add") {
      const { count, error } = await db
        .from("favorite_items")
        .select("id", { count: "exact", head: true })
        .eq("list_id", list.id);
      check(error);
      const { data: existing } = await db
        .from("favorite_items")
        .select("id")
        .eq("list_id", list.id)
        .eq("product_id", input.product_id!)
        .maybeSingle();
      if (!existing && (count ?? 0) >= 100)
        return json({ error: "Je kunt maximaal 100 favorieten bewaren" }, 400);
      if (!(await product(input.product_id!)).available)
        return json({ error: "Dit product is niet beschikbaar" }, 404);
      const added = await db
        .from("favorite_items")
        .upsert(
          { list_id: list.id, product_id: input.product_id! },
          { onConflict: "list_id,product_id" },
        );
      check(added.error);
    }
    if (input.action === "remove") {
      const removed = await db
        .from("favorite_items")
        .delete()
        .eq("list_id", list.id)
        .eq("product_id", input.product_id!);
      check(removed.error);
    }
    const { data: items, error: itemsError } = await db
      .from("favorite_items")
      .select("product_id")
      .eq("list_id", list.id)
      .order("created_at")
      .order("id")
      .limit(100);
    check(itemsError);
    const ids = (items ?? []).map((i) => i.product_id);
    if (input.action === "share") {
      if (!ids.length) return json({ error: "Voeg eerst een favoriet toe" }, 400);
      const token = randomBytes(32).toString("hex");
      const saved = await db
        .from("favorite_shares")
        .insert({ shop_id: shop.id, token_hash: hash(token), product_ids: snapshotIds(ids) });
      check(saved.error);
      return json({ share_token: token });
    }
    return json({ products: await products(ids), shared: false });
  } catch (error) {
    console.error("Favorieten aanvraag mislukt", error);
    return json({ error: "Favorieten konden niet worden geladen. Probeer het opnieuw." }, 503);
  }
}
