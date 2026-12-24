import { supabase, isConfigured, money, escapeHTML, setupCommon, getCart, saveCart, getVariantPrice, productImage, toast } from "./client.js";
setupCommon();
const root = document.querySelector("#product-detail");
const params = new URLSearchParams(location.search);
const id = params.get("id");
let product = null;
let variants = [];

const load = async () => {
  if (!isConfigured || !supabase) { root.innerHTML = `<p class="catalog-status">Set up the Supabase project in assets/js/config.js to load product details.</p>`; return; }
  if (!id) { root.innerHTML = `<div class="empty-state"><h3>Product not found.</h3><a class="button button-dark" href="index.html#shop">Back to shop</a></div>`; return; }
  const { data, error } = await supabase.from("products").select("*,categories(name,slug),product_variants(id,size,color,sku,stock,price_override,active)").eq("id", id).eq("status", "active").maybeSingle();
  if (error || !data) { root.innerHTML = `<div class="empty-state"><h3>We couldn't find this product.</h3><a class="button button-dark" href="index.html#shop">Back to shop</a></div>`; return; }
  product = data;
  variants = (data.product_variants || []).filter((v) => v.active && v.stock > 0);
  document.title = `${data.name} — VELUSH`;
  const startingPrice = variants.length
    ? Math.min(...variants.map((v) => getVariantPrice(data, v)))
    : Number(data.price);
  root.innerHTML = `
    <div class="product-gallery"><div class="product-gallery-main">${productImage(data.image_url, data.name)}</div></div>
    <div class="product-info"><p class="eyebrow">${escapeHTML(data.categories?.name || "VELUSH COLLECTION")}</p><h1>${escapeHTML(data.name)}</h1><p class="price" id="variant-price">From ${money(startingPrice)}</p><p class="description">${escapeHTML(data.description || "A considered everyday essential from VELUSH.")}</p>
      <div class="option-field"><label for="variant-select">Choose size / colour</label><select id="variant-select"><option value="">Select an available option</option>${variants.map((v) => `<option value="${v.id}">${escapeHTML([v.size,v.color].filter(Boolean).join(" / ") || v.sku)} · ${v.stock} available</option>`).join("")}</select></div>
      <div class="quantity-row"><label for="quantity">Quantity</label><input id="quantity" type="number" min="1" max="10" value="1"></div>
      <button class="button button-dark button-full" id="add-to-cart" type="button" ${variants.length ? "" : "disabled"}>Add to bag <span>↗</span></button>
      <p class="stock-note">${variants.length ? "Availability is updated from the live VELUSH inventory." : "This product is not currently available."}</p>
      <p class="stock-note">Delivery: ৳80 inside Dhaka · ৳130 outside Dhaka · Free over ৳3,500.</p>
    </div>`;
  const variantSelect = document.querySelector("#variant-select");
  variantSelect.addEventListener("change", () => {
    const variant = variants.find((v) => v.id === variantSelect.value);
    document.querySelector("#variant-price").textContent = money(getVariantPrice(product, variant));
    document.querySelector("#quantity").max = String(Math.min(10, variant?.stock || 10));
  });
  document.querySelector("#add-to-cart").addEventListener("click", () => {
    const variant = variants.find((v) => v.id === variantSelect.value);
    if (!variant) { toast("Please select an available size / colour."); return; }
    const quantity = Math.max(1, Math.min(Number(document.querySelector("#quantity").value) || 1, 10, variant.stock));
    const cart = getCart();
    const existing = cart.find((item) => item.variant_id === variant.id);
    if (existing) existing.quantity = Math.min(variant.stock, existing.quantity + quantity);
    else cart.push({ variant_id: variant.id, product_id: product.id, name: product.name, image_url: product.image_url, unit_price: getVariantPrice(product, variant), variant_label: [variant.size, variant.color].filter(Boolean).join(" / "), quantity });
    saveCart(cart);
    toast("Added to your bag.");
  });
};
load();
