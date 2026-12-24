import "./config.js";

const config = window.VELUSH_CONFIG || {};
const configured = Boolean(
  config.supabaseUrl &&
  config.supabasePublishableKey &&
  !config.supabaseUrl.includes("YOUR_PROJECT") &&
  !config.supabasePublishableKey.startsWith("YOUR_")
);

export const isConfigured = configured;
export const supabase = configured && window.supabase?.createClient
  ? window.supabase.createClient(config.supabaseUrl, config.supabasePublishableKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    })
  : null;

export const money = (value) => `৳${new Intl.NumberFormat("en-BD", { maximumFractionDigits: 0 }).format(Number(value || 0))}`;

export const escapeHTML = (value = "") => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));

export const getCart = () => {
  try {
    const data = JSON.parse(localStorage.getItem("velush-cart") || "[]");
    return Array.isArray(data) ? data : [];
  } catch { return []; }
};

export const saveCart = (cart) => {
  try { localStorage.setItem("velush-cart", JSON.stringify(cart)); }
  catch (error) { console.warn("VELUSH bag could not be saved in this browser.", error); }
  updateCartCount();
};

export const updateCartCount = () => {
  const count = getCart().reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  document.querySelectorAll("[data-cart-count]").forEach((node) => { node.textContent = String(count); });
};

export const toast = (message) => {
  const node = document.querySelector("#toast");
  if (!node) return;
  node.textContent = message;
  node.classList.add("show");
  window.clearTimeout(toast.timer);
  toast.timer = window.setTimeout(() => node.classList.remove("show"), 2800);
};

export const showConnectionMessage = (node, message) => {
  if (node) node.textContent = message;
};

export const setupCommon = () => {
  document.querySelectorAll("[data-year]").forEach((node) => { node.textContent = new Date().getFullYear(); });
  updateCartCount();
  let storedTheme = null;
  try { storedTheme = localStorage.getItem("velush-theme"); } catch { /* Storage may be blocked. */ }
  const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches || false;
  const applyTheme = (theme, persist = false) => {
    const dark = theme === "dark";
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
      button.setAttribute("aria-checked", String(dark));
      button.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    });
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.setAttribute("content", dark ? "#171916" : "#f7f6f2");
    if (persist) {
      try { localStorage.setItem("velush-theme", theme); } catch { /* Theme still applies for this visit. */ }
    }
  };
  applyTheme(storedTheme === "dark" || storedTheme === "light" ? storedTheme : (prefersDark ? "dark" : "light"));
  document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(next, true);
    });
  });
  const menuButton = document.querySelector("[data-menu-toggle]");
  const mobileNav = document.querySelector("[data-mobile-nav]");
  if (menuButton && mobileNav) {
    const closeMenu = () => {
      mobileNav.hidden = true;
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Open menu");
    };
    menuButton.addEventListener("click", () => {
      const open = menuButton.getAttribute("aria-expanded") !== "true";
      menuButton.setAttribute("aria-expanded", String(open));
      menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      mobileNav.hidden = !open;
    });
    mobileNav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !mobileNav.hidden) {
        closeMenu();
        menuButton.focus();
      }
    });
    document.addEventListener("click", (event) => {
      if (!mobileNav.hidden && !menuButton.contains(event.target) && !mobileNav.contains(event.target)) closeMenu();
    });
  }
};

export const productImage = (url, alt = "") => typeof url === "string" && url.startsWith("https://")
  ? `<img src="${escapeHTML(url)}" alt="${escapeHTML(alt)}" loading="lazy">`
  : `<span class="image-placeholder" aria-hidden="true">V</span>`;

export const getVariantPrice = (product, variant) => Number(variant?.price_override ?? product.price ?? 0);

export const cartSubtotal = (cart) => cart.reduce((sum, item) => sum + Number(item.unit_price) * Number(item.quantity), 0);
