import { supabase, isConfigured, money, escapeHTML, setupCommon } from "./client.js";
setupCommon();
const loginView = document.querySelector("#admin-login");
const appView = document.querySelector("#admin-app");
const loginForm = document.querySelector("#admin-login-form");
const loginMessage = document.querySelector("#admin-login-message");
const panel = document.querySelector("#admin-panel");
const adminMessage = document.querySelector("#admin-message");
let categories = [];
let products = [];
let orders = [];
let editingProductId = null;
let activeTab = "overview";

const tell = (message, error = false) => {
  adminMessage.textContent = message;
  adminMessage.className = `form-message${error ? " error" : " success"}`;
};
const requireClient = () => {
  if (!isConfigured || !supabase) throw new Error("Supabase configuration is missing. Update assets/js/config.js.");
};
const getAdmin = async () => {
  requireClient();
  const { data: { session }, error } = await supabase.auth.getSession();
  if (error || !session) return null;
  if (session.user.app_metadata?.role !== "admin") {
    await supabase.auth.signOut();
    throw new Error("This account does not have VELUSH administrator access. Ask the project owner to grant the admin role in Supabase.");
  }
  return session.user;
};
const loadBaseData = async () => {
  const [categoryResult, productResult, orderResult] = await Promise.all([
    supabase.from("categories").select("id,name,slug,position").order("position"),
    supabase.from("products").select("id,name,slug,price,status,stock_total,image_url,category_id,featured,created_at,categories(name),product_variants(id,size,color,sku,stock,active,price_override)").order("created_at", { ascending: false }),
    supabase.from("orders").select("id,order_number,customer_name,phone,email,address,delivery_zone,notes,subtotal,delivery_fee,total,status,payment_method,payment_status,created_at,order_items(quantity,product_name,variant_label,line_total)").order("created_at", { ascending: false }).limit(500)
  ]);
  const error = categoryResult.error || productResult.error || orderResult.error;
  if (error) throw error;
  categories = categoryResult.data || [];
  products = productResult.data || [];
  orders = orderResult.data || [];
};
const pageCopy = {
  overview: ["Dashboard <em>overview.</em>", "A clear view of your store, orders and inventory."],
  products: ["Product <em>catalogue.</em>", "Create, update and publish confirmed VELUSH products."],
  inventory: ["Stock <em>management.</em>", "Manage each size, colour, SKU and available quantity."],
  orders: ["Order <em>management.</em>", "Review customer orders and update fulfilment status."],
  customers: ["Customer <em>directory.</em>", "Customer details from recent orders. Handle this information confidentially."]
};
const setPanel = (tab) => {
  activeTab = tab;
  document.querySelectorAll("[data-tab]").forEach((button) => {
    const active = button.dataset.tab === tab;
    button.classList.toggle("active", active);
    if (active) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  const [title, description] = pageCopy[tab] || pageCopy.overview;
  document.querySelector("#admin-page-title").innerHTML = title;
  document.querySelector("#admin-page-description").textContent = description;
  if (tab === "overview") renderOverview();
  if (tab === "products") renderProducts();
  if (tab === "inventory") renderInventory();
  if (tab === "orders") renderOrders();
  if (tab === "customers") renderCustomers();
  closeSidebar();
};
const showApp = async () => {
  const user = await getAdmin();
  if (!user) return false;
  await loadBaseData();
  loginView.hidden = true;
  appView.hidden = false;
  document.querySelector("#admin-session-actions").textContent = user.email || "Administrator";
  setPanel("overview");
  return true;
};

const closeSidebar = () => {
  appView.classList.remove("sidebar-open");
  const toggle = document.querySelector("#admin-mobile-menu");
  const backdrop = document.querySelector("#admin-sidebar-backdrop");
  toggle?.setAttribute("aria-expanded", "false");
  toggle?.setAttribute("aria-label", "Open navigation");
  if (backdrop) backdrop.hidden = true;
};

function renderOverview() {
  const openOrders = orders.filter((o) => ["new", "confirmed", "processing"].includes(o.status)).length;
  const deliveredRevenue = orders.filter((o) => o.status === "delivered").reduce((sum, order) => sum + Number(order.total), 0);
  const variants = products.flatMap((product) => product.product_variants || []).filter((variant) => variant.active);
  const healthyStock = variants.filter((variant) => variant.stock > 3).length;
  const lowStock = variants.filter((variant) => variant.stock > 0 && variant.stock <= 3).length;
  const outOfStock = variants.filter((variant) => variant.stock <= 0).length;
  const totalVariants = variants.length;
  const pct = (count) => totalVariants ? (count / totalVariants) * 100 : 0;
  const activeProducts = products.filter((product) => product.status === "active").length;
  const draftProducts = products.filter((product) => product.status === "draft").length;

  panel.innerHTML = `
    <section class="admin-overview-kpis" aria-label="Store summary">
      <article class="admin-stat-card"><div class="admin-stat-top"><span class="admin-stat-label">Products</span><span class="admin-stat-icon" aria-hidden="true">◇</span></div><strong class="admin-stat-value">${products.length}</strong><small class="admin-stat-note">${activeProducts} published · ${draftProducts} drafts</small></article>
      <article class="admin-stat-card"><div class="admin-stat-top"><span class="admin-stat-label">Orders to process</span><span class="admin-stat-icon" aria-hidden="true">▣</span></div><strong class="admin-stat-value">${openOrders}</strong><small class="admin-stat-note">New, confirmed or processing</small></article>
      <article class="admin-stat-card"><div class="admin-stat-top"><span class="admin-stat-label">Delivered sales</span><span class="admin-stat-icon" aria-hidden="true">৳</span></div><strong class="admin-stat-value">${money(deliveredRevenue)}</strong><small class="admin-stat-note">Delivered orders in the latest ${orders.length} loaded records</small></article>
      <article class="admin-stat-card"><div class="admin-stat-top"><span class="admin-stat-label">Low-stock variants</span><span class="admin-stat-icon" aria-hidden="true">!</span></div><strong class="admin-stat-value">${lowStock}</strong><small class="admin-stat-note">Active variants with 1–3 units left</small></article>
    </section>

    <section class="admin-dashboard-grid" aria-label="Inventory and quick actions">
      <article class="admin-surface-card">
        <div class="admin-card-heading"><h2>Inventory status</h2><span class="admin-card-caption">Active variants only</span></div>
        <div class="admin-stock-summary">
          <div class="admin-stock-total"><strong>${totalVariants}</strong><span>Total active variants</span></div>
          <div class="admin-stock-bar" role="img" aria-label="${healthyStock} healthy-stock variants, ${lowStock} low-stock variants, ${outOfStock} out-of-stock variants">
            <span class="healthy" style="width:${pct(healthyStock)}%"></span><span class="low" style="width:${pct(lowStock)}%"></span><span class="empty" style="width:${pct(outOfStock)}%"></span>
          </div>
          <div class="admin-stock-legend">
            <div><i aria-hidden="true"></i><span>Healthy</span><strong>${healthyStock}</strong></div>
            <div><i aria-hidden="true"></i><span>Low stock</span><strong>${lowStock}</strong></div>
            <div><i aria-hidden="true"></i><span>Out of stock</span><strong>${outOfStock}</strong></div>
          </div>
        </div>
      </article>
      <article class="admin-surface-card">
        <div class="admin-card-heading"><h2>Quick actions</h2><span class="admin-card-caption">Store workspace</span></div>
        <div class="admin-quick-links">
          <button type="button" class="admin-quick-link" data-quick-tab="products">Add or edit a product <span aria-hidden="true">↗</span></button>
          <button type="button" class="admin-quick-link" data-quick-tab="inventory">Update inventory <span aria-hidden="true">↗</span></button>
          <button type="button" class="admin-quick-link" data-quick-tab="orders">Review orders <span aria-hidden="true">↗</span></button>
        </div>
      </article>
    </section>

    <section class="admin-surface-card">
      <div class="admin-card-heading"><h2>Recent orders</h2><span class="admin-card-caption">Latest ${Math.min(8, orders.length)} of ${orders.length} loaded</span></div>
      ${orders.length ? orderTable(orders.slice(0, 8)) : `<p class="admin-note">No orders have been received yet. New COD orders will appear here.</p>`}
    </section>
    <p class="admin-note">Delivered sales and customer summaries use the latest 500 orders loaded by this dashboard. This is an operational snapshot, not an accounting report.</p>`;

  panel.querySelectorAll("[data-quick-tab]").forEach((button) => {
    button.addEventListener("click", () => setPanel(button.dataset.quickTab));
  });
  panel.querySelectorAll("[data-save-order]").forEach((button) => {
    button.addEventListener("click", () => updateOrder(button.dataset.saveOrder));
  });
}

function renderProducts() {
  panel.innerHTML = `<div class="admin-title-row"><div><h2>${editingProductId ? "Edit product" : "Add a product"}</h2><p class="admin-note">Only publish products after confirming all details and variants.</p></div></div><form id="product-form"><div class="admin-form-grid"><label>Product name<input name="name" required maxlength="120"></label><label>Category<select name="category_id" required>${categories.map((c) => `<option value="${c.id}">${escapeHTML(c.name)}</option>`).join("")}</select></label><label>Price (BDT)<input name="price" type="number" min="1" step="1" required></label><label>Compare-at price (optional)<input name="compare_at_price" type="number" min="0" step="1"></label><label>Product image<input name="image" type="file" accept="image/jpeg,image/png,image/webp"></label><label>Or image URL<input name="image_url" type="url" placeholder="https://…"></label><label class="wide">Short description<textarea name="description" rows="3" maxlength="1200" required></textarea></label><label>Publishing status<select name="status"><option value="draft">Draft</option><option value="active">Active / publish</option><option value="archived">Archived</option></select></label><label class="checkbox-field"><input name="featured" type="checkbox"> Feature on homepage</label></div><div class="admin-actions"><button class="button button-dark" type="submit">${editingProductId ? "Save changes" : "Create product"}</button><button class="button button-outline" id="cancel-product-edit" type="button">Clear form</button></div></form><h2>Product catalogue</h2>${productTable()}`;
  const form = document.querySelector("#product-form");
  if (editingProductId) {
    const p = products.find((item) => item.id === editingProductId);
    if (p) {
      form.elements.namedItem("name").value = p.name; form.category_id.value = p.category_id; form.price.value = p.price;
      form.compare_at_price.value = p.compare_at_price || ""; form.image_url.value = p.image_url || "";
      form.description.value = p.description || ""; form.status.value = p.status; form.featured.checked = p.featured;
    }
  }
  form.addEventListener("submit", saveProduct);
  document.querySelector("#cancel-product-edit").addEventListener("click", () => { editingProductId = null; renderProducts(); });
  panel.querySelectorAll("[data-edit-product]").forEach((button) => button.addEventListener("click", () => { editingProductId = button.dataset.editProduct; renderProducts(); window.scrollTo({top:0,behavior:"smooth"}); }));
  panel.querySelectorAll("[data-archive-product]").forEach((button) => button.addEventListener("click", () => archiveProduct(button.dataset.archiveProduct)));
}
function productTable() {
  if (!products.length) return `<p class="admin-note">No products yet. Add the first confirmed product above.</p>`;
  return `<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Variants</th><th>Status</th><th>Actions</th></tr></thead><tbody>${products.map((p) => `<tr><td>${escapeHTML(p.name)}</td><td>${escapeHTML(p.categories?.name || "—")}</td><td>${money(p.price)}</td><td>${(p.product_variants || []).length}</td><td><span class="badge status-${escapeHTML(p.status)}">${escapeHTML(p.status)}</span></td><td><button class="text-link" data-edit-product="${p.id}">Edit</button> <button class="text-link" data-archive-product="${p.id}">Archive</button></td></tr>`).join("")}</tbody></table></div>`;
}
async function saveProduct(event) {
  event.preventDefault();
  try {
    const form = event.currentTarget;
    const values = new FormData(form);
    const payload = {
      name: String(values.get("name")).trim(),
      slug: slugify(String(values.get("name"))),
      category_id: values.get("category_id"),
      price: Number(values.get("price")),
      compare_at_price: values.get("compare_at_price") ? Number(values.get("compare_at_price")) : null,
      description: String(values.get("description")).trim(),
      status: values.get("status"),
      featured: values.get("featured") === "on"
    };
    const file = values.get("image");
    if (file && file.size) {
      if (file.size > 5 * 1024 * 1024) throw new Error("Image must be 5 MB or smaller.");
      if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error("Use a JPG, PNG or WebP image.");
      const path = `${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g,"-")}`;
      const { error: uploadError } = await supabase.storage.from("product-images").upload(path, file, { contentType:file.type, upsert:false });
      if (uploadError) throw uploadError;
      payload.image_url = supabase.storage.from("product-images").getPublicUrl(path).data.publicUrl;
    } else if (values.get("image_url")) payload.image_url = String(values.get("image_url")).trim();
    if (editingProductId) {
      const { error } = await supabase.from("products").update(payload).eq("id", editingProductId);
      if (error) throw error;
      editingProductId = null; tell("Product updated.");
    } else {
      const { error } = await supabase.from("products").insert(payload);
      if (error) throw error;
      tell("Product created. Add all available sizes and colours in Inventory before customers can buy it.");
    }
    await loadBaseData(); renderProducts();
  } catch (error) { tell(error.message || "Could not save product.", true); }
}
function slugify(value) { return value.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,100); }
async function archiveProduct(id) {
  if (!confirm("Archive this product? It will disappear from the public shop but remain in order records.")) return;
  const { error } = await supabase.from("products").update({status:"archived"}).eq("id",id);
  if (error) { tell(error.message,true); return; }
  await loadBaseData(); renderProducts(); tell("Product archived.");
}
function renderInventory() {
  const productOptions = products.map((p) => `<option value="${p.id}">${escapeHTML(p.name)}</option>`).join("");
  const rows = products.flatMap((p) => (p.product_variants || []).map((v) => ({...v, product_name:p.name, product_status:p.status})));
  panel.innerHTML = `<h2>Variant and stock management</h2><p class="admin-note">Create one inventory variant for each size / colour combination. A product is purchasable only when an active variant has stock.</p><form id="variant-form"><div class="admin-form-grid"><label class="wide">Product<select name="product_id" required>${productOptions}</select></label><label>Size<input name="size" required maxlength="30" placeholder="M"></label><label>Colour<input name="color" maxlength="40" placeholder="Black"></label><label>SKU<input name="sku" required maxlength="80"></label><label>Stock quantity<input name="stock" type="number" min="0" step="1" required value="0"></label><label>Variant price override (optional)<input name="price_override" type="number" min="1" step="1"></label></div><button class="button button-dark" type="submit">Add variant</button></form><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Product / SKU</th><th>Size</th><th>Colour</th><th>Price</th><th>Stock</th><th>Active</th><th>Save</th></tr></thead><tbody>${rows.map((v) => `<tr data-variant-row="${v.id}"><td>${escapeHTML(v.product_name)}<br><small>${escapeHTML(v.sku)}</small></td><td><input data-size value="${escapeHTML(v.size || "")}"></td><td><input data-color value="${escapeHTML(v.color || "")}"></td><td>${v.price_override ? money(v.price_override) : "Base price"}</td><td><input data-stock type="number" min="0" value="${v.stock}" style="width:78px"></td><td><input data-active type="checkbox" ${v.active ? "checked" : ""}></td><td><button class="text-link" data-save-variant="${v.id}">Save</button></td></tr>`).join("")}</tbody></table></div>`;
  document.querySelector("#variant-form").addEventListener("submit", addVariant);
  panel.querySelectorAll("[data-save-variant]").forEach((button) => button.addEventListener("click", () => saveVariant(button.dataset.saveVariant)));
}
async function addVariant(event) {
  event.preventDefault();
  const fd = new FormData(event.currentTarget);
  const payload = { product_id:fd.get("product_id"), size:String(fd.get("size")).trim(), color:String(fd.get("color")).trim() || null, sku:String(fd.get("sku")).trim(), stock:Number(fd.get("stock")), price_override:fd.get("price_override") ? Number(fd.get("price_override")) : null };
  const { error } = await supabase.from("product_variants").insert(payload);
  if (error) { tell(error.message,true); return; }
  await loadBaseData(); renderInventory(); tell("Inventory variant added.");
}
async function saveVariant(id) {
  const row = panel.querySelector(`[data-variant-row="${id}"]`);
  const payload = { size:row.querySelector("[data-size]").value.trim(), color:row.querySelector("[data-color]").value.trim() || null, stock:Number(row.querySelector("[data-stock]").value), active:row.querySelector("[data-active]").checked };
  const { error } = await supabase.from("product_variants").update(payload).eq("id",id);
  if (error) { tell(error.message,true); return; }
  await loadBaseData(); renderInventory(); tell("Inventory updated.");
}
function orderTable(list) {
  return `<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Order</th><th>Customer</th><th>Phone</th><th>Delivery</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th>Update</th></tr></thead><tbody>${list.map((o) => `<tr><td>${escapeHTML(o.order_number)}<br><small>${new Date(o.created_at).toLocaleString("en-BD")}</small></td><td>${escapeHTML(o.customer_name)}</td><td>${escapeHTML(o.phone)}</td><td><details><summary>Address & fee</summary><div>${escapeHTML(o.address)}</div><small>${o.delivery_zone === "dhaka" ? "Inside Dhaka" : "Outside Dhaka"} · ${money(o.delivery_fee)}</small>${o.notes ? `<div>Note: ${escapeHTML(o.notes)}</div>` : ""}</details></td><td><details><summary>View items</summary>${(o.order_items || []).map((item) => `<div>${escapeHTML(item.product_name)} · ${escapeHTML(item.variant_label)} × ${item.quantity} — ${money(item.line_total)}</div>`).join("")}</details></td><td>${money(o.total)}</td><td><select data-payment-status="${o.id}">${["unpaid","paid","refunded"].map((s) => `<option value="${s}" ${o.payment_status===s?"selected":""}>${s}</option>`).join("")}</select></td><td><span class="badge status-${escapeHTML(o.status)}">${escapeHTML(o.status)}</span></td><td><select data-order-status="${o.id}">${["new","confirmed","processing","shipped","delivered","cancelled"].map((s) => `<option value="${s}" ${o.status===s?"selected":""}>${s}</option>`).join("")}</select> <button class="text-link" data-save-order="${o.id}">Save</button></td></tr>`).join("")}</tbody></table></div>`;
}
function renderOrders() { panel.innerHTML = `<h2>Order management</h2><p class="admin-note">Update the fulfilment status after the team has completed each step.</p>${orders.length ? orderTable(orders) : `<p class="admin-note">No orders received yet.</p>`}`; panel.querySelectorAll("[data-save-order]").forEach((button) => button.addEventListener("click", () => updateOrder(button.dataset.saveOrder))); }
async function updateOrder(id) {
  const status = panel.querySelector(`[data-order-status="${id}"]`).value;
  const payment_status = panel.querySelector(`[data-payment-status="${id}"]`).value;
  const { error } = await supabase.from("orders").update({status,payment_status}).eq("id",id);
  if (error) { tell(error.message,true); return; }
  await loadBaseData(); renderOrders(); tell("Order status updated.");
}
function renderCustomers() {
  const map = new Map();
  orders.forEach((o) => {
    const key = o.phone;
    if (!map.has(key)) map.set(key,{name:o.customer_name,phone:o.phone,email:o.email,orders:0,total:0,last:o.created_at});
    const c = map.get(key); c.orders += 1; c.total += Number(o.total); if (new Date(o.created_at)>new Date(c.last)) c.last=o.created_at;
  });
  const customers=[...map.values()].sort((a,b)=>new Date(b.last)-new Date(a.last));
  panel.innerHTML = `<h2>Customer directory</h2><p class="admin-note">Customer information is collected from orders. Handle it confidentially and only use it for fulfilment and support.</p>${customers.length ? `<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Customer</th><th>Phone</th><th>Email</th><th>Orders</th><th>Order value</th><th>Last order</th></tr></thead><tbody>${customers.map((c)=>`<tr><td>${escapeHTML(c.name)}</td><td>${escapeHTML(c.phone)}</td><td>${escapeHTML(c.email || "—")}</td><td>${c.orders}</td><td>${money(c.total)}</td><td>${new Date(c.last).toLocaleDateString("en-BD")}</td></tr>`).join("")}</tbody></table></div>` : `<p class="admin-note">Customer records will appear after the first order.</p>`}`;
}

document.querySelectorAll("[data-tab]").forEach((button) => button.addEventListener("click", () => setPanel(button.dataset.tab)));
const mobileMenu = document.querySelector("#admin-mobile-menu");
const sidebarBackdrop = document.querySelector("#admin-sidebar-backdrop");
mobileMenu.addEventListener("click", () => {
  const open = !appView.classList.contains("sidebar-open");
  appView.classList.toggle("sidebar-open", open);
  mobileMenu.setAttribute("aria-expanded", String(open));
  mobileMenu.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  sidebarBackdrop.hidden = !open;
});
sidebarBackdrop.addEventListener("click", closeSidebar);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && appView.classList.contains("sidebar-open")) {
    closeSidebar();
    mobileMenu.focus();
  }
});
document.querySelector("#admin-refresh").addEventListener("click", async () => {
  const button = document.querySelector("#admin-refresh");
  button.disabled = true;
  try {
    await loadBaseData();
    setPanel(activeTab);
    tell("Dashboard data refreshed.");
  } catch (error) {
    tell(error.message || "Could not refresh dashboard data.", true);
  } finally {
    button.disabled = false;
  }
});
loginForm.addEventListener("submit", async (event) => {
  event.preventDefault(); loginMessage.textContent = ""; loginMessage.classList.remove("error");
  try {
    requireClient();
    const fd = new FormData(loginForm);
    const { error } = await supabase.auth.signInWithPassword({email:String(fd.get("email")).trim(),password:String(fd.get("password"))});
    if (error) throw error;
    const ok = await showApp();
    if (!ok) loginMessage.textContent = "Please sign in with an administrator account.";
  } catch (error) { loginMessage.textContent = error.message; loginMessage.classList.add("error"); }
});
document.querySelector("#admin-sign-out").addEventListener("click", async () => { await supabase.auth.signOut(); location.reload(); });
(async () => {
  if (!isConfigured) { loginMessage.textContent = "Supabase is not configured. Update assets/js/config.js before using the admin area."; return; }
  try { await showApp(); } catch (error) { loginMessage.textContent = error.message; loginMessage.classList.add("error"); }
})();
