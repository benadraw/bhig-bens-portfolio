/* ==========================================================================
   products.js — fetch + render products, filters, and detail modal
   ========================================================================== */

let ALL_PRODUCTS = [];
let ACTIVE_PRODUCT = null;
let SELECTED_SIZE = null;

async function fetchProducts(params = {}) {
  const qs = new URLSearchParams(params).toString();
  const res = await fetch(`${API_BASE}/products${qs ? `?${qs}` : ''}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Could not load products');
  return data.products;
}

function productCardHTML(p) {
  const onSale = p.oldPrice && p.oldPrice > p.price;
  const outOfStock = p.stock === 0;
  return `
    <div class="product-card" data-id="${p._id}">
      <div class="product-thumb">
        ${outOfStock ? '<span class="badge out">Sold out</span>' : onSale ? '<span class="badge sale">Sale</span>' : ''}
        <div class="number-badge">${(p.name.match(/\d+/) || ['9'])[0]}</div>
        ${renderJerseySVG((p.colors && p.colors[0]) || 'green')}
      </div>
      <div class="product-body">
        <span class="cat">${p.category} · ${p.team || 'Super Eagles'}</span>
        <h3>${p.name}</h3>
        <div class="price-row">
          <span class="price">${formatNaira(p.price)}</span>
          ${onSale ? `<span class="old-price">${formatNaira(p.oldPrice)}</span>` : ''}
        </div>
        <div class="product-actions">
          <button class="btn btn-outline btn-sm view-btn" data-id="${p._id}">Quick view</button>
          <button class="btn btn-primary btn-sm add-btn" data-id="${p._id}" ${outOfStock ? 'disabled' : ''}>Add to cart</button>
        </div>
      </div>
    </div>`;
}

function attachCardHandlers(scope = document) {
  scope.querySelectorAll('.view-btn').forEach((btn) =>
    btn.addEventListener('click', () => openProductModal(btn.dataset.id))
  );
  scope.querySelectorAll('.add-btn').forEach((btn) =>
    btn.addEventListener('click', () => {
      const product = ALL_PRODUCTS.find((p) => p._id === btn.dataset.id);
      if (!product) return;
      const size = (product.sizes && product.sizes[0]) || 'M';
      addToCart(product, size, 1);
    })
  );
}

/* ---------- index.html featured strip ---------- */
async function renderFeatured() {
  const mount = document.getElementById('featured-grid');
  if (!mount) return;
  try {
    const products = await fetchProducts();
    ALL_PRODUCTS = products;
    const featured = products.filter((p) => p.featured).slice(0, 4);
    mount.innerHTML = (featured.length ? featured : products.slice(0, 4)).map(productCardHTML).join('');
    attachCardHandlers(mount);
  } catch (err) {
    mount.innerHTML = `<p style="color:var(--ink-soft)">Could not load products right now: ${err.message}</p>`;
  }
}

/* ---------- products.html full catalog ---------- */
async function renderCatalog() {
  const mount = document.getElementById('product-grid');
  if (!mount) return;

  const urlParams = new URLSearchParams(window.location.search);
  let activeCategory = urlParams.get('category') || 'all';

  const pills = document.querySelectorAll('.cat-pill');
  const searchInput = document.getElementById('search-input');

  async function load() {
    mount.innerHTML = '<p style="color:var(--ink-soft)">Loading jerseys…</p>';
    try {
      const params = {};
      if (activeCategory && activeCategory !== 'all') params.category = activeCategory;
      if (searchInput && searchInput.value.trim()) params.search = searchInput.value.trim();

      const products = await fetchProducts(params);
      ALL_PRODUCTS = products;

      if (!products.length) {
        mount.innerHTML = `
          <div class="empty-state" style="grid-column:1/-1;">
            <div class="number-badge" style="margin:0 auto 16px;">0</div>
            <h3>No jerseys match that search</h3>
            <p style="color:var(--ink-soft); margin-top:8px;">Try a different category or clear your search.</p>
          </div>`;
        return;
      }

      mount.innerHTML = products.map(productCardHTML).join('');
      attachCardHandlers(mount);
    } catch (err) {
      mount.innerHTML = `<p style="color:var(--ink-soft)">${err.message}</p>`;
    }
  }

  pills.forEach((pill) => {
    if (pill.dataset.category === activeCategory) pill.classList.add('active');
    pill.addEventListener('click', () => {
      pills.forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      activeCategory = pill.dataset.category;
      load();
    });
  });

  let debounceTimer;
  searchInput?.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(load, 300);
  });

  load();
}

/* ---------- product detail modal ---------- */
function openProductModal(id) {
  const product = ALL_PRODUCTS.find((p) => p._id === id);
  if (!product) return;
  ACTIVE_PRODUCT = product;
  SELECTED_SIZE = (product.sizes && product.sizes[0]) || 'M';

  let modal = document.getElementById('product-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'product-modal';
    modal.className = 'admin-modal-backdrop';
    document.body.appendChild(modal);
  }

  modal.innerHTML = `
    <div class="admin-modal" style="max-width:760px;">
      <div class="pd-layout">
        <div class="pd-image">${renderJerseySVG((product.colors && product.colors[0]) || 'green')}</div>
        <div>
          <span class="eyebrow">${product.category} · ${product.team || 'Super Eagles'}</span>
          <h2 style="font-family:var(--font-display); text-transform:uppercase; margin:10px 0;">${product.name}</h2>
          <p style="color:var(--ink-soft); line-height:1.6;">${product.description || ''}</p>
          <div class="price-row" style="margin:16px 0;">
            <span class="price" style="font-size:24px;">${formatNaira(product.price)}</span>
            ${product.oldPrice ? `<span class="old-price">${formatNaira(product.oldPrice)}</span>` : ''}
          </div>
          <label style="font-weight:600; font-size:13.5px;">Size</label>
          <div class="size-grid" id="modal-size-grid">
            ${(product.sizes || ['S','M','L','XL']).map((s) => `<div class="size-opt ${s === SELECTED_SIZE ? 'selected' : ''}" data-size="${s}">${s}</div>`).join('')}
          </div>
          <div style="display:flex; gap:12px; align-items:center;">
            <button class="btn btn-primary" id="modal-add-btn" ${product.stock === 0 ? 'disabled' : ''}>${product.stock === 0 ? 'Sold out' : 'Add to cart'}</button>
            <button class="btn btn-outline" id="modal-close-btn">Close</button>
          </div>
        </div>
      </div>
    </div>`;

  modal.classList.add('open');

  modal.querySelectorAll('.size-opt').forEach((opt) =>
    opt.addEventListener('click', () => {
      modal.querySelectorAll('.size-opt').forEach((o) => o.classList.remove('selected'));
      opt.classList.add('selected');
      SELECTED_SIZE = opt.dataset.size;
    })
  );

  document.getElementById('modal-add-btn')?.addEventListener('click', () => {
    addToCart(product, SELECTED_SIZE, 1);
    modal.classList.remove('open');
  });
  document.getElementById('modal-close-btn')?.addEventListener('click', () => modal.classList.remove('open'));
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('open'); });
}

document.addEventListener('DOMContentLoaded', () => {
  renderFeatured();
  renderCatalog();
});
