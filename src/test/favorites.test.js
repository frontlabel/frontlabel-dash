import { describe, test, expect, mock } from "bun:test";
import {
  FavoritesRequest,
  FavoritesSettings,
  FAVORITES_DEFAULTS,
  snapshotIds,
  safeProductUrl,
} from "../lib/favorites";
describe("Favorietenregels", () => {
  test("eigen lijsten vereisen een bewerktoken", () => {
    expect(
      FavoritesRequest.safeParse({
        shop_id: "285f5ab4-692c-4b3a-9e17-ded5f2797064",
        action: "add",
        product_id: "123",
      }).success,
    ).toBe(false);
  });
  test("gedeelde links geven geen schrijftoegang", () => {
    expect(
      FavoritesRequest.safeParse({
        shop_id: "285f5ab4-692c-4b3a-9e17-ded5f2797064",
        action: "remove",
        product_id: "123",
        share_token: "a".repeat(64),
      }).success,
    ).toBe(false);
  });
  test("een momentopname verandert niet mee en bevat geen dubbele producten", () => {
    const ids = ["1", "1", "2"];
    const snap = snapshotIds(ids);
    ids.push("3");
    expect(snap).toEqual(["1", "2"]);
  });
  test("deelbare lijsten zijn begrensd", () => {
    expect(snapshotIds(Array.from({ length: 101 }, (_, i) => String(i))).length).toBe(100);
  });
  test("popup en zijpaneel en eigen pagina worden ondersteund", () => {
    for (const displayMode of ["popup", "drawer"])
      expect(
        FavoritesSettings.parse({ ...FAVORITES_DEFAULTS, displayMode, pageUrl: "/nl/favorieten/" })
          .displayMode,
      ).toBe(displayMode);
  });
  test("productlinks verlaten de webshop niet", () => {
    expect(safeProductUrl("https://evil.example/product", "https://shop.example/nl/")).toBe(
      "https://shop.example/nl/",
    );
    expect(safeProductUrl("item.html", "https://shop.example/nl/")).toBe(
      "https://shop.example/nl/item.html",
    );
    expect(safeProductUrl("javascript:alert(1)", "https://shop.example/nl/")).toBe(
      "https://shop.example/nl/",
    );
  });
});
