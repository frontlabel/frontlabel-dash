import { test, expect } from "bun:test";
import { runInNewContext } from "node:vm";
import { buildFavoritesScript } from "../lib/favorites-widget.server";

test("het winkelscript werkt zonder naamhelpers uit de serverbundel", () => {
  const original = Function.prototype.toString;
  let script;
  try {
    Function.prototype.toString = function () {
      const source = original.call(this);
      return source.includes("sl_favorites_")
        ? source.replace("{", '{ __name(function(){}, "test"); __name2(function(){}, "test");')
        : source;
    };
    script = buildFavoritesScript({}, "test-shop", "https://app.example");
  } finally {
    Function.prototype.toString = original;
  }
  // An already initialized widget exits after the injected naming helpers run.
  expect(() => runInNewContext(script, { window: { __shoplabelFavorites: true } })).not.toThrow();
});