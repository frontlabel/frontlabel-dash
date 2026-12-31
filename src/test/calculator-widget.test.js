import { test, expect } from "bun:test";
import { runInNewContext } from "node:vm";
import { buildTileCalculatorScript } from "../lib/widget-scripts.server";

function storefront(settings, applies = true, hasCart = true, theme = null) {
  const elements = [];
  function element(tag) {
    const attributes = {}, listeners = {}, classes = new Set();
    const el = { tag, attributes, listeners, children: [], style: {}, className: "", value: "",
      classList: { add: c => classes.add(c), remove: c => classes.delete(c), contains: c => classes.has(c) },
      setAttribute: (k, v) => { attributes[k] = v; },
      getAttribute: k => attributes[k],
      appendChild(child) { this.children.push(child); child.parentNode = this; },
      insertBefore(child, reference) { const index = this.children.indexOf(reference); if(index < 0) throw new Error("Missing reference"); this.children.splice(index, 0, child); child.parentNode = this; },
      addEventListener: (name, callback) => { listeners[name] = callback; },
      remove() { this.removed = true; }, focus() {},
      querySelector(selector) { return selector.startsWith('.btn-cart,') ? (hasCart ? cart : null) : fields[selector] ?? null; },
    };
    elements.push(el); return el;
  }
  const fields = {};
  for (const cls of ["len", "wid", "mar", "info", "calc", "res", "x"]) fields[`.slbl-tc-${cls}`] = element("input");
  fields['.slbl-tc-len'].value = "4"; fields['.slbl-tc-wid'].value = "3"; fields['.slbl-tc-mar'].value = "10";
  fields['input[name="product"]'] = { value: "30" };
  const body = element("body"), root = element("html"), form = element("form"); body.appendChild(form);
  const options = element("div"), cartRow = element("div"), cart = element("button");
  if (theme) form.querySelectorAll = () => [{ classList: { contains: () => false }, getClientRects: () => [{}] }];
  form.appendChild(options); if(hasCart) { form.appendChild(cartRow); cartRow.appendChild(cart); }
  const document = { readyState: "complete", body, documentElement: root, head: element("head"), createElement: element,
    getElementById: () => form, querySelector: () => null };
  runInNewContext(buildTileCalculatorScript(settings, "285f5ab4-692c-4b3a-9e17-ded5f2797064", "https://app.example"), {
    window: theme ? { getComputedStyle: () => theme } : {}, document, fetch: async () => ({ ok: true, json: async () => ({ applies }) }),
  });
  return { elements, fields, root, body, form, options, cartRow };
}
for (const mode of ["inline", "popup", "drawer"]) test(`${mode} staat vóór de winkelwagenrij en na de productopties`, () => {
  const page = storefront({ displayMode: mode });
  const wrap = page.elements.find(e => e.className === "slbl-tc-wrap");
  expect(page.form.children).toEqual([page.options, wrap, page.cartRow]);
});
test("Zonder herkenbare winkelwagenknop staat de calculator vóór het productformulier", () => {
  const page = storefront({ displayMode: "inline" }, true, false);
  const wrap = page.elements.find(e => e.className === "slbl-tc-wrap");
  expect(page.body.children).toEqual([wrap, page.form]);
});
test("Inline toont direct een formulier zonder dialoog, openingsknop of scrollblokkering", () => {
  const page = storefront({ displayMode: "inline" });
  expect(page.elements.some(e => e.className.includes("slbl-tc-inline"))).toBe(true);
  expect(page.elements.some(e => e.attributes.role === "dialog")).toBe(false);
  expect(page.elements.some(e => e.textContent === "Bereken hoeveel je nodig hebt")).toBe(false);
  expect(page.root.classList.contains("slbl-tc-locked")).toBe(false);
  page.fields['.slbl-tc-calc'].listeners.click();
  expect(page.fields['.slbl-tc-res'].innerHTML).toContain("12,00");
  expect(page.fields['.slbl-tc-res'].innerHTML).toContain("13,20");
});
for (const mode of ["popup", "drawer"]) test(`${mode} opent alleen na klikken en sluiten heft scrollblokkering op`, () => {
  const page = storefront({ displayMode: mode });
  expect(page.elements.some(e => e.attributes.role === "dialog")).toBe(false);
  page.elements.find(e => e.textContent === "Bereken hoeveel je nodig hebt").listeners.click();
  expect(page.elements.some(e => e.attributes.role === "dialog")).toBe(true);
  expect(page.root.classList.contains("slbl-tc-locked")).toBe(true);
  page.fields['.slbl-tc-x'].listeners.click();
  expect(page.root.classList.contains("slbl-tc-locked")).toBe(false);
});
test("Inline toont geen formulier op een uitgesloten product", async () => {
  const page = storefront({ displayMode: "inline", targeting: { mode: "all", excludedProductIds: ["30"] } }, false);
  await new Promise(resolve => setTimeout(resolve, 0));
  expect(page.elements.some(e => e.className.includes("slbl-tc-inline"))).toBe(false);
});

test("Calculator neemt de randstijl van de shop over, onafhankelijk van de knopkleur", () => {
  const theme = { visibility: "visible", display: "block", borderRadius: "18px", color: "rgb(24, 48, 74)", backgroundColor: "rgb(238, 243, 248)" };
  for (const edge of ["Top", "Right", "Bottom", "Left"]) {
    theme["border" + edge + "Width"] = "3px";
    theme["border" + edge + "Style"] = "dashed";
    theme["border" + edge + "Color"] = "rgb(30, 90, 150)";
  }
  const page = storefront({ displayMode: "inline", buttonColor: "#FF8800" }, true, true, theme);
  const css = page.elements.find(e => e.tag === "style").textContent;
  expect(css).toContain("border-top:3px dashed rgb(30, 90, 150)");
  expect(css).toContain("border-radius:18px");
});

test("Zonder shopveld gebruikt de calculator een neutrale rand en compacte velden", () => {
  const page = storefront({ displayMode: "inline", buttonColor: "#FF8800" });
  const css = page.elements.find(e => e.tag === "style").textContent;
  expect(css).toContain("border:1px solid #dedede");
  expect(css).toContain("width:10rem;max-width:100%");
});
