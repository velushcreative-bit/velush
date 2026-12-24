import { supabase, isConfigured, money, escapeHTML, setupCommon, productImage } from "./client.js";

setupCommon();
const grid = document.querySelector("#product-grid");
const status = document.querySelector("#catalog-status");
const empty = document.querySelector("#catalog-empty");
const searchInput = document.querySelector("#product-search");
const categoryFilter = document.querySelector("#category-filter");
const sortFilter = document.querySelector("#sort-filter");
let products = [];
let categories = [];

const lowestAvailablePrice = (product) => {
  const prices = (product.product_variants || [])
    .filter((variant) => variant.active && variant.stock > 0)
    .map((variant) => Number(variant.price_override ?? product.price));
  return prices.length ? Math.min(...prices) : Number.POSITIVE_INFINITY;
};

const render = () => {
  const query = (searchInput?.value || "").trim().toLowerCase();
  const category = categoryFilter?.value || "";
  let filtered = products.filter((product) => {
    const variants = (product.product_variants || []).filter((v) => v.active && v.stock > 0);
    const text = `${product.name} ${product.description || ""} ${product.categories?.name || ""}`.toLowerCase();
    return variants.length && (!query || text.includes(query)) && (!category || product.category_id === category);
  });
  switch (sortFilter?.value) {
    case "newest": filtered.sort((a,b) => new Date(b.created_at) - new Date(a.created_at)); break;
    case "price-low": filtered.sort((a,b) => lowestAvailablePrice(a) - lowestAvailablePrice(b)); break;
    case "price-high": filtered.sort((a,b) => lowestAvailablePrice(b) - lowestAvailablePrice(a)); break;
    case "name": filtered.sort((a,b) => a.name.localeCompare(b.name)); break;
    default: filtered.sort((a,b) => Number(b.featured) - Number(a.featured));
  }
  grid.innerHTML = filtered.map((product) => `
    <article class="product-card">
      <a class="product-card-image" href="product.html?id=${encodeURIComponent(product.id)}" aria-label="View ${escapeHTML(product.name)}">
        ${productImage(product.image_url, product.name)}
      </a>
      <div class="product-card-info">
        <p class="product-card-category">${escapeHTML(product.categories?.name || "VELUSH")}</p>
        <h3>${escapeHTML(product.name)}</h3>
        <p class="product-card-price">From ${money(Math.min(...(product.product_variants || []).filter((v) => v.active && v.stock > 0).map((v) => Number(v.price_override ?? product.price))))} ${product.compare_at_price ? `<del>${money(product.compare_at_price)}</del>` : ""}</p>
        <a class="product-card-link" href="product.html?id=${encodeURIComponent(product.id)}">View details ↗</a>
      </div>
    </article>`).join("");
  empty.hidden = filtered.length !== 0;
  if (products.length) status.textContent = `${filtered.length} ${filtered.length === 1 ? "piece" : "pieces"} available`;
};

const load = async () => {
  if (!isConfigured || !supabase) {
    status.textContent = "Catalogue connection is not configured yet. Add the Supabase project URL and publishable key in assets/js/config.js.";
    empty.hidden = false;
    empty.querySelector("h3").textContent = "The collection is being prepared.";
    return;
  }
  const [categoryResult, productResult] = await Promise.all([
    supabase.from("categories").select("id,name,slug,position").order("position"),
    supabase.from("products").select("id,name,slug,description,price,compare_at_price,image_url,category_id,featured,created_at,categories(name,slug),product_variants(id,size,color,sku,stock,price_override,active)").eq("status", "active").order("created_at", { ascending: false })
  ]);
  if (categoryResult.error || productResult.error) {
    status.textContent = "We could not load the catalogue. Please check the Supabase setup and database migration.";
    console.error(categoryResult.error || productResult.error);
    empty.hidden = false;
    return;
  }
  categories = categoryResult.data || [];
  products = productResult.data || [];
  categoryFilter.innerHTML = `<option value="">All categories</option>` + categories.map((c) => `<option value="${c.id}">${escapeHTML(c.name)}</option>`).join("");
  status.textContent = products.length ? "" : "No products have been published yet.";
  render();
};

searchInput?.addEventListener("input", render);
categoryFilter?.addEventListener("change", render);
sortFilter?.addEventListener("change", render);
document.querySelectorAll("[data-category-link]").forEach((link) => link.addEventListener("click", () => {
  const slug = link.dataset.categoryLink;
  const match = categories.find((c) => c.slug === slug);
  if (match) categoryFilter.value = match.id;
  render();
}));
load();
