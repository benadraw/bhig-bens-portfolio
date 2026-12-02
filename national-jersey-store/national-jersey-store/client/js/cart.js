/* ==========================================================================
   cart.js — localStorage cart + cart/checkout page rendering
   ========================================================================== */

const CART_KEY = 'njs_cart';
const SHIPPING_FEE = 2500;

function getCart() {
  try { return JSON.parse(localStorage.getItem(CART_KEY) || '[]'); }
  catch { return []; }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  const badge = document.getElementById('cart-count');
  if (badge) badge.textContent = cart.reduce((s, i) => s + i.quantity, 0);
}

function addToCart(product, size, quantity = 1) {
  const cart = getCart();
  const existing = cart.find((i) => i.productId === product._id && i.size === size);
  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.push({
      productId: product._id,
      name: product.name,
      price: product.price,
      image: product.image,
      colors: product.colors,
      size,
      quantity,
    });
  }
  saveCart(cart);
  showToast(`${product.name} (${size}) added to cart`);
}

function removeFromCart(productId, size) {
  const cart = getCart().filter((i) => !(i.productId === productId && i.size === size));
  saveCart(cart);
  renderCartPage();
}

function updateCartQty(productId, size, quantity) {
  const cart = getCart();
  const item = cart.find((i) => i.productId === productId && i.size === size);
  if (item) {
    item.quantity = Math.max(1, quantity);
    saveCart(cart);
    renderCartPage();
  }
}

function cartTotals() {
  const cart = getCart();
  const itemsTotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const shippingFee = cart.length ? SHIPPING_FEE : 0;
  return { itemsTotal, shippingFee, total: itemsTotal + shippingFee };
}

/* ---------- cart.html rendering ---------- */
function renderCartPage() {
  const list = document.getElementById('cart-list');
  if (!list) return;

  const cart = getCart();

  if (!cart.length) {
    list.innerHTML = `
      <div class="empty-state">
        <div class="number-badge" style="margin:0 auto 16px;">0</div>
        <h3>Your cart is empty</h3>
        <p style="color:var(--ink-soft); margin: 8px 0 22px;">Browse the collection and add a kit you'll be proud to wear.</p>
        <a href="products.html" class="btn btn-primary">Shop jerseys</a>
      </div>`;
  } else {
    list.innerHTML = cart.map((item) => `
      <div class="cart-item">
        <div class="thumb">${renderJerseySVG((item.colors && item.colors[0]) || 'green')}</div>
        <div class="meta">
          <h4>${item.name}</h4>
          <div class="sub">Size: ${item.size}</div>
          <div class="qty-stepper" style="margin-top:10px;">
            <button data-action="dec" data-id="${item.productId}" data-size="${item.size}">−</button>
            <span>${item.quantity}</span>
            <button data-action="inc" data-id="${item.productId}" data-size="${item.size}">+</button>
          </div>
        </div>
        <div class="line-right">
          <span class="price">${formatNaira(item.price * item.quantity)}</span>
          <a href="#" class="remove-link" data-action="remove" data-id="${item.productId}" data-size="${item.size}">Remove</a>
        </div>
      </div>
    `).join('');
  }

  const { itemsTotal, shippingFee, total } = cartTotals();
  const setText = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  setText('sum-items', formatNaira(itemsTotal));
  setText('sum-shipping', shippingFee ? formatNaira(shippingFee) : '—');
  setText('sum-total', formatNaira(total));

  const checkoutBtn = document.getElementById('checkout-btn');
  if (checkoutBtn) {
    checkoutBtn.toggleAttribute('disabled', cart.length === 0);
    checkoutBtn.onclick = (e) => { if (!cart.length) e.preventDefault(); };
  }

  list.querySelectorAll('[data-action]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const { action, id, size } = btn.dataset;
      const cart = getCart();
      const item = cart.find((i) => i.productId === id && i.size === size);
      if (!item) return;
      if (action === 'inc') updateCartQty(id, size, item.quantity + 1);
      if (action === 'dec') updateCartQty(id, size, item.quantity - 1);
      if (action === 'remove') removeFromCart(id, size);
    });
  });
}

/* ---------- checkout.html rendering + submit ---------- */
function renderCheckoutSummary() {
  const box = document.getElementById('checkout-summary');
  if (!box) return;

  const cart = getCart();
  const { itemsTotal, shippingFee, total } = cartTotals();

  box.innerHTML = `
    ${cart.map((i) => `
      <div class="summary-row">
        <span>${i.name} × ${i.quantity} (${i.size})</span>
        <span class="price">${formatNaira(i.price * i.quantity)}</span>
      </div>`).join('')}
    <div class="summary-row"><span>Subtotal</span><span class="price">${formatNaira(itemsTotal)}</span></div>
    <div class="summary-row"><span>Shipping</span><span class="price">${formatNaira(shippingFee)}</span></div>
    <div class="summary-row total"><span>Total</span><span class="price">${formatNaira(total)}</span></div>
  `;
}

async function submitOrder(e) {
  e.preventDefault();
  const errorBox = document.getElementById('form-error');
  hideFormError(errorBox);

  if (!getToken()) {
    showToast('Please log in to place an order');
    setTimeout(() => (window.location.href = 'login.html'), 700);
    return;
  }

  const cart = getCart();
  if (!cart.length) {
    showFormError(errorBox, 'Your cart is empty');
    return;
  }

  const { itemsTotal, shippingFee, total } = cartTotals();
  const payload = {
    items: cart.map((i) => ({
      product: i.productId,
      name: i.name,
      image: i.image,
      size: i.size,
      quantity: i.quantity,
      price: i.price,
    })),
    shippingAddress: {
      fullName: document.getElementById('ship-name').value.trim(),
      phone: document.getElementById('ship-phone').value.trim(),
      address: document.getElementById('ship-address').value.trim(),
      city: document.getElementById('ship-city').value.trim(),
      state: document.getElementById('ship-state').value.trim(),
    },
    paymentMethod: document.getElementById('ship-payment').value,
    itemsTotal,
    shippingFee,
    total,
  };

  const submitBtn = document.getElementById('place-order-btn');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Placing order…';

  try {
    const res = await fetch(`${API_BASE}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Could not place order');

    localStorage.removeItem(CART_KEY);
    document.getElementById('checkout-form').style.display = 'none';
    document.getElementById('order-success').classList.add('show');
    document.getElementById('order-success').style.display = 'block';
  } catch (err) {
    showFormError(errorBox, err.message);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Place order';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  renderCartPage();
  renderCheckoutSummary();

  const form = document.getElementById('checkout-form');
  if (form) form.addEventListener('submit', submitOrder);
});
