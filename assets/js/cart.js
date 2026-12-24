import { money, escapeHTML, setupCommon, getCart, saveCart, cartSubtotal, productImage, toast } from "./client.js";
setupCommon();
const root = document.querySelector("#cart-content");
const render = () => {
  const cart = getCart();
  if (!cart.length) {
    root.innerHTML = `<div class="empty-state"><span class="empty-mark">V</span><h3>Your bag is waiting.</h3><p>Explore the collection and add something considered.</p><a class="button button-dark" href="index.html#shop">Explore the collection ↗</a></div>`;
    return;
  }
  root.innerHTML = `<div class="cart-layout"><div class="cart-lines">${cart.map((item, index) => `<article class="cart-line" data-index="${index}"><div>${productImage(item.image_url, item.name)}</div><div><h3>${escapeHTML(item.name)}</h3><p>${escapeHTML(item.variant_label || "Selected option")}</p><p>${money(item.unit_price)}</p><label class="sr-only" for="qty-${index}">Quantity for ${escapeHTML(item.name)}</label><input id="qty-${index}" type="number" min="1" max="10" value="${Number(item.quantity)}" data-quantity="${index}"><button class="remove-link" type="button" data-remove="${index}">Remove</button></div><strong>${money(Number(item.unit_price) * Number(item.quantity))}</strong></article>`).join("")}</div><aside class="summary-card"><h2>Summary</h2><div class="summary-row"><span>Subtotal</span><strong>${money(cartSubtotal(cart))}</strong></div><div class="summary-row"><span>Delivery</span><span>Calculated at checkout</span></div><p class="form-note">Free delivery on orders over ৳3,500.</p><a class="button button-dark button-full" href="checkout.html">Continue to checkout ↗</a><p class="form-note">Cash on Delivery. Delivery charges: ৳80 inside Dhaka or ৳130 outside Dhaka.</p></aside></div>`;
  root.querySelectorAll("[data-quantity]").forEach((input) => input.addEventListener("change", () => {
    const next = Math.max(1, Math.min(10, Number(input.value) || 1));
    const updated = getCart(); updated[Number(input.dataset.quantity)].quantity = next; saveCart(updated); render();
  }));
  root.querySelectorAll("[data-remove]").forEach((button) => button.addEventListener("click", () => {
    const updated = getCart(); updated.splice(Number(button.dataset.remove), 1); saveCart(updated); render(); toast("Removed from your bag.");
  }));
};
render();
