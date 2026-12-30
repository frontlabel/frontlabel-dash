import { test, expect, mock } from "bun:test";
const shopId = "285f5ab4-692c-4b3a-9e17-ded5f2797064";
const store = { favorite_lists: [], favorite_items: [], favorite_shares: [] };
let enabled = true;
function from(table) {
  let filters = [],
    operation = "select",
    value;
  const q = {
    select() {
      return q;
    },
    eq(k, v) {
      filters.push([k, v]);
      return q;
    },
    order() {
      return q;
    },
    limit() {
      return q;
    },
    maybeSingle() {
      return exec(true);
    },
    single() {
      return exec(true);
    },
    upsert(v) {
      operation = "upsert";
      value = v;
      return q;
    },
    insert(v) {
      operation = "insert";
      value = v;
      return q;
    },
    delete() {
      operation = "delete";
      return q;
    },
    then(resolve, reject) {
      return exec(false).then(resolve, reject);
    },
  };
  async function exec(single) {
    if (table === "shops")
      return {
        data: {
          id: shopId,
          ecom_url: "https://shop.example/nl/",
          api_key: "test",
          api_secret: "test",
          status: "connected",
          api_language: "nl",
        },
        error: null,
      };
    if (table === "shop_apps") return { data: { enabled }, error: null };
    const rows = store[table];
    const matches = (r) => filters.every(([k, v]) => r[k] === v);
    if (operation === "delete") store[table] = rows.filter((r) => !matches(r));
    if (operation === "insert" || operation === "upsert") {
      const old =
        operation === "upsert" &&
        rows.find((r) =>
          table === "favorite_lists"
            ? r.shop_id === value.shop_id && r.token_hash === value.token_hash
            : r.list_id === value.list_id && r.product_id === value.product_id,
        );
      if (!old) rows.push({ ...value, id: crypto.randomUUID() });
      return { data: single ? old || rows.at(-1) : null, error: null };
    }
    const data = store[table].filter(matches);
    return { data: single ? (data[0] ?? null) : data, count: data.length, error: null };
  }
  return q;
}
mock.module("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { from } }));
const { handleFavorites } = await import("../lib/favorites.server");
const originalFetch = globalThis.fetch;
globalThis.fetch = async () =>
  Response.json({
    product: { title: "Product", isVisible: true, url: "product.html", priceIncl: 12.5 },
  });
const token = "a".repeat(64),
  other = "c".repeat(64);
async function request(action, extras = {}, origin = "https://shop.example") {
  return handleFavorites(
    new Request("https://app.example/api/public/favorites", {
      method: "POST",
      headers: { Origin: origin },
      body: JSON.stringify({ shop_id: shopId, action, token, ...extras }),
    }),
  );
}
test("toevoegen is idempotent en verschillende cookies hebben eigen lijsten", async () => {
  expect((await request("add", { product_id: "123" })).status).toBe(200);
  expect((await request("add", { product_id: "123" })).status).toBe(200);
  expect((await (await request("list")).json()).products).toHaveLength(1);
  expect((await (await request("list", { token: other })).json()).products).toHaveLength(0);
});
test("gedeelde momentopname blijft behouden na verwijderen uit eigen lijst", async () => {
  const shared = await (await request("share")).json();
  expect(shared.share_token).toHaveLength(64);
  await request("remove", { product_id: "123" });
  expect((await (await request("list")).json()).products).toHaveLength(0);
  expect(
    (await (await request("shared", { share_token: shared.share_token, token: undefined })).json())
      .products,
  ).toHaveLength(1);
  expect(
    (
      await request("remove", {
        product_id: "123",
        share_token: shared.share_token,
        token: undefined,
      })
    ).status,
  ).toBe(400);
});
test("andere webshops en uitgeschakelde apps hebben geen toegang", async () => {
  expect((await request("list", {}, "https://other.example")).status).toBe(403);
  enabled = false;
  expect((await request("list")).status).toBe(403);
  enabled = true;
});
test("lijsttoken staat alleen gehasht in de opslag", () => {
  expect(store.favorite_lists.some((r) => r.token_hash === token)).toBe(false);
  globalThis.fetch = originalFetch;
});
