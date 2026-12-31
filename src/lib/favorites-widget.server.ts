import { appButtonCss } from "./app-button-style";
import { FAVORITES_DEFAULTS, FavoritesSettings } from "./favorites";
export function buildFavoritesScript(
  settings: Record<string, unknown>,
  shopId: string,
  origin: string,
) {
  const parsed = FavoritesSettings.safeParse({ ...FAVORITES_DEFAULTS, ...settings });
  const s = parsed.success ? parsed.data : FAVORITES_DEFAULTS;
  // Development/build transforms add naming helpers to nested functions. Those
  // helpers live in the server module, not in the storefront's script scope.
  const source = favoritesWidget.toString();
  const helpers = [...new Set(source.match(/\b__name\d*\b/g) ?? [])];
  const declarations = helpers.map((name) => `const ${name} = (fn) => fn;`).join("\n");
  return `(function(){${declarations}\n(${source})(${JSON.stringify({ ...s, buttonCss: appButtonCss('[data-shoplabel-favorite-product]', s.buttonStyle, s.buttonColor), shopId, endpoint: origin + "/api/public/favorites" }).replace(/</g, "\\u003c")});})();`;
}
/** Serialized into the single storefront script; no browser work runs during SSR. */
function favoritesWidget(s: {
  title: string;
  emptyText: string;
  buttonColor: string;
  buttonCss: string;
  displayMode: string;
  pageUrl: string;
  shopId: string;
  endpoint: string;
}) {
  const win = window as Window & { __shoplabelFavorites?: boolean };
  if (win.__shoplabelFavorites) return;
  win.__shoplabelFavorites = true;
  type Product = {
    id: string;
    title: string;
    image: string | null;
    price: number | null;
    url: string;
    available: boolean;
  };
  let own: Product[] = [];
  let shown: Product[] = [];
  let shared = false;
  let busy = false;
  let returnFocus: HTMLElement | null = null;
  const cookieName = "sl_favorites_" + s.shopId;
  let token = "";
  let cookieWarning = false;
  const shareParam = new URL(location.href).searchParams.get("sl_favorites");
  function makeToken() {
    return Array.from(crypto.getRandomValues(new Uint8Array(32)), (v) =>
      v.toString(16).padStart(2, "0"),
    ).join("");
  }
  function identity() {
    if (token) return token;
    token =
      document.cookie
        .split("; ")
        .find((c) => c.startsWith(cookieName + "="))
        ?.slice(cookieName.length + 1) || "";
    if (!/^[a-f0-9]{64}$/.test(token)) {
      token = makeToken();
      document.cookie =
        cookieName +
        "=" +
        token +
        "; Path=/; Max-Age=31536000; SameSite=Lax" +
        (location.protocol === "https:" ? "; Secure" : "");
    }
    cookieWarning = !document.cookie.includes(cookieName + "=" + token);
    return token;
  }
  async function api(action: string, product_id?: string) {
    const body: Record<string, string> = { shop_id: s.shopId, action };
    if (action === "shared") body.share_token = shareParam || "";
    else body.token = identity();
    if (product_id) body.product_id = product_id;
    const res = await fetch(s.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Favorieten konden niet worden geladen");
    return data;
  }
  function el(tag: string, text?: string) {
    const n = document.createElement(tag);
    if (text) n.textContent = text;
    return n;
  }
  function button(text: string, fn: () => void) {
    const b = el("button", text) as HTMLButtonElement;
    b.type = "button";
    b.addEventListener("click", fn);
    return b;
  }
  let overlay: HTMLElement;
  let panel: HTMLElement;
  let content: HTMLElement;
  let status: HTMLElement;
  let shareButton: HTMLButtonElement;
  let exitShare: HTMLButtonElement;
  let inline = false;
  function message(text: string) {
    status.textContent = text;
  }
  function updateButtons() {
    document.querySelectorAll<HTMLAnchorElement>('a[href*="/account/wishlist/"]').forEach((a) => {
      if (!a.querySelector("[data-shoplabel-favorites-count]")) {
        const count = el("span");
        count.setAttribute("data-shoplabel-favorites-count", "");
        count.setAttribute("aria-hidden", "true");
        count.style.marginLeft = ".375rem";
        a.append(count);
      }
    });
    document.querySelectorAll<HTMLAnchorElement>('a[href*="/wishlistAdd/"]').forEach((a) => {
      const id = a.href.match(/\/wishlistAdd\/(\d+)/)?.[1];
      const form = document.getElementById("product_configure_form");
      const product = form?.querySelector<HTMLInputElement>('input[name="product"]')?.value;
      if (form && (product === id || form.contains(a))) a.setAttribute("data-shoplabel-favorite-product", "");
      const selected = own.some((p) => p.id === id);
      a.setAttribute(
        "aria-label",
        selected ? "Verwijderen uit favorieten" : "Toevoegen aan favorieten",
      );
      a.setAttribute("aria-pressed", String(selected));
      a.title = selected ? "Verwijderen uit favorieten" : "Toevoegen aan favorieten";
      a.classList.toggle("shoplabel-favorite-active", selected);
    });
    document.querySelectorAll<HTMLElement>("[data-shoplabel-favorites-count]").forEach((n) => {
      if (n.textContent !== String(own.length)) n.textContent = String(own.length);
    });
  }
  function render() {
    content.replaceChildren();
    if (!shown.length) content.append(el("p", s.emptyText));
    for (const p of shown) {
      const card = el("article");
      card.className = "sl-fav-item";
      if (p.image) {
        const image = el("img") as HTMLImageElement;
        image.src = p.image;
        image.alt = p.title;
        image.width = 80;
        image.height = 80;
        image.loading = "lazy";
        card.append(image);
      }
      const info = el("div");
      const link = el("a", p.title) as HTMLAnchorElement;
      link.href = p.url;
      info.append(link);
      if (p.price !== null)
        info.append(
          el(
            "p",
            new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" }).format(p.price),
          ),
        );
      if (!p.available) info.append(el("p", "Niet meer beschikbaar"));
      card.append(info);
      if (!shared) card.append(button("Verwijderen", () => mutate("remove", p.id)));
      content.append(card);
    }
    shareButton.hidden = shared || !shown.length;
    exitShare.hidden = !shared;
    updateButtons();
  }
  async function load(useShared = false) {
    message("Favorieten laden…");
    try {
      const data = await api(useShared ? "shared" : "list");
      shared = useShared;
      shown = data.products;
      if (!shared) own = shown;
      render();
      message(
        cookieWarning
          ? "Cookies zijn geblokkeerd. Je favorieten worden niet onthouden na dit bezoek."
          : shared
            ? "Gedeelde favorieten — alleen bekijken"
            : "",
      );
    } catch (e) {
      message(e instanceof Error ? e.message : "Probeer het opnieuw");
    }
  }
  function close() {
    if (inline) return;
    overlay.hidden = true;
    document.body.style.overflow = oldOverflow;
    returnFocus?.focus();
  }
  let oldOverflow = "";
  async function open() {
    if (!inline && overlay.hidden) {
      returnFocus = document.activeElement as HTMLElement;
      oldOverflow = document.body.style.overflow;
      overlay.hidden = false;
      document.body.style.overflow = "hidden";
      panel.querySelector<HTMLButtonElement>("button")?.focus();
    }
    await load(!!shareParam && shared);
  }
  async function mutate(action: string, id: string) {
    if (busy) return;
    busy = true;
    try {
      const data = await api(action, id);
      own = data.products;
      shown = own;
      shared = false;
      render();
      message(action === "add" ? "Toegevoegd aan favorieten" : "Verwijderd uit favorieten");
    } catch (e) {
      if (!inline && overlay.hidden) await open();
      message(e instanceof Error ? e.message : "Probeer het opnieuw");
    } finally {
      busy = false;
    }
  }
  async function share() {
    shareButton.disabled = true;
    try {
      const data = await api("share");
      const url = new URL(s.pageUrl || location.href, location.origin);
      if (url.origin !== location.origin)
        throw new Error("Het pagina-adres moet bij deze webshop horen");
      url.search = "";
      url.hash = "";
      url.searchParams.set("sl_favorites", data.share_token);
      try {
        await navigator.clipboard.writeText(url.href);
        message("Link gekopieerd. Iedereen met deze link kan deze producten bekijken.");
      } catch {
        const input = el("input") as HTMLInputElement;
        input.value = url.href;
        input.readOnly = true;
        input.setAttribute("aria-label", "Deelbare link");
        status.replaceChildren(input);
        input.select();
      }
    } catch (e) {
      message(e instanceof Error ? e.message : "Delen is niet gelukt");
    } finally {
      shareButton.disabled = false;
    }
  }
  function ready() {
    const style = el("style");
    style.textContent =
      ".sl-fav-overlay{position:fixed;inset:0;z-index:2147483600;background:#0008;display:flex;justify-content:center;align-items:center}.sl-fav-overlay[hidden]{display:none}.sl-fav-panel{box-sizing:border-box;background:#fff;color:#18191d;width:min(600px,100%);max-height:90dvh;overflow:auto;padding:32px;border-radius:12px;font:inherit}.sl-fav-drawer{justify-content:flex-end;align-items:stretch}.sl-fav-drawer .sl-fav-panel{max-height:100dvh;border-radius:0}.sl-fav-panel h2{font-size:1.5rem;margin:0 0 24px}.sl-fav-panel p{font-size:.875rem}.sl-fav-panel button{cursor:pointer;padding:12px 16px;border:1px solid #e5e7eb;border-radius:8px;background:#fff;color:#18191d;font:inherit}.sl-fav-item{display:flex;align-items:center;gap:16px;border-bottom:1px solid #e5e7eb;padding:16px 0}.sl-fav-item img{object-fit:contain;flex-shrink:0}.sl-fav-item div{flex:1;min-width:0}.sl-fav-item a{color:inherit;font-weight:600}.sl-fav-item button{font-size:.875rem}.sl-fav-footer{display:flex;gap:8px;flex-wrap:wrap;margin-top:24px}.sl-fav-panel input{width:100%;box-sizing:border-box}.shoplabel-favorite-active{color:" +
      s.buttonColor +
      "!important}.sl-fav-status{margin-top:16px}.sl-fav-panel [hidden]{display:none!important}@media(max-width:480px){.sl-fav-panel{padding:20px}.sl-fav-item{flex-wrap:wrap}.sl-fav-item img{width:60px;height:60px}}";
    style.textContent += s.buttonCss + "[data-shoplabel-favorite-product][aria-pressed=true]{box-shadow:inset 0 0 0 2px currentColor}";
    document.head.append(style);
    overlay = el("div");
    overlay.className = "sl-fav-overlay" + (s.displayMode === "drawer" ? " sl-fav-drawer" : "");
    overlay.hidden = true;
    panel = el("section");
    panel.className = "sl-fav-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    panel.setAttribute("aria-label", s.title);
    const closeBtn = button("Sluiten", close);
    closeBtn.style.float = "right";
    panel.append(closeBtn, el("h2", s.title));
    content = el("div");
    panel.append(content);
    const footer = el("div");
    footer.className = "sl-fav-footer";
    shareButton = button("Deel favorieten", share);
    shareButton.style.background = s.buttonColor;
    shareButton.style.color = "#fff";
    exitShare = button("Mijn favorieten", () => load(false));
    exitShare.hidden = true;
    footer.append(
      shareButton,
      exitShare,
      button("Opnieuw laden", () => load(shared)),
    );
    status = el("p");
    status.className = "sl-fav-status";
    status.setAttribute("role", "status");
    panel.append(footer, status);
    overlay.append(panel);
    let pageMatch = false;
    try {
      pageMatch = !!s.pageUrl && new URL(s.pageUrl, location.origin).pathname === location.pathname;
    } catch {}
    const host =
      document.querySelector<HTMLElement>("[data-shoplabel-favorites]") ||
      (pageMatch ? document.querySelector<HTMLElement>("main") : null);
    if (host) {
      inline = true;
      host.append(panel);
      panel.removeAttribute("aria-modal");
      panel.setAttribute("role", "region");
      closeBtn.remove();
    } else document.body.append(overlay);
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) close();
    });
    panel.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close();
      if (e.key === "Tab" && !inline) {
        const focusable = Array.from(
          panel.querySelectorAll<HTMLElement>("button:not([hidden]):not(:disabled),a[href],input"),
        ).filter((n) => n.getClientRects().length);
        const first = focusable[0],
          last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    });
    document.addEventListener(
      "click",
      (e) => {
        const a = (e.target as Element)?.closest<HTMLAnchorElement>(
          'a[href*="/wishlistAdd/"],a[href*="/account/wishlist"],[data-shoplabel-favorites-open]',
        );
        if (!a) return;
        const id = a.getAttribute("href")?.match(/\/wishlistAdd\/(\d+)/)?.[1];
        e.preventDefault();
        e.stopImmediatePropagation();
        if (id) {
          mutate(own.some((p) => p.id === id) ? "remove" : "add", id);
        } else if (s.pageUrl && !inline) {
          const url = new URL(s.pageUrl, location.origin);
          if (url.origin === location.origin) location.href = url.href;
          else open();
        } else {
          shared = false;
          open();
        }
      },
      true,
    );
    new MutationObserver(() => updateButtons()).observe(document.body, {
      childList: true,
      subtree: true,
    });
    if (shareParam) {
      const robots = document.createElement("meta");
      robots.name = "robots";
      robots.content = "noindex, nofollow";
      document.head.append(robots);
      shared = true;
      if (!inline) {
        overlay.hidden = false;
        oldOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        closeBtn.focus();
      }
      load(true);
    } else {
      load(false);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready);
  else ready();
}
