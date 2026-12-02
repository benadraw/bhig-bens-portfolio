/* ==========================================================================
   app.js — shared utilities used across every page
   ========================================================================== */

const API_BASE = '/api';

/* ---------- currency ---------- */
function formatNaira(amount) {
  const n = Number(amount) || 0;
  return '₦' + n.toLocaleString('en-NG');
}

/* ---------- toast ---------- */
function showToast(message) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}

/* ---------- jersey SVG generator (no image assets needed) ---------- */
const JERSEY_PALETTES = {
  green: { main: '#05532F', trim: '#F2B705', accent: '#00A651' },
  white: { main: '#FFFFFF', trim: '#05532F', accent: '#00A651' },
  black: { main: '#0B1410', trim: '#F2B705', accent: '#05532F' },
};

function renderJerseySVG(colorKey = 'green', number = '9') {
  const p = JERSEY_PALETTES[colorKey] || JERSEY_PALETTES.green;
  const strokeForBody = colorKey === 'white' ? '#DCE3DD' : 'none';
  return `
  <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Jersey">
    <path d="M60 20 L20 55 L38 82 L55 68 L55 175 Q100 190 145 175 L145 68 L162 82 L180 55 L140 20
             Q130 34 100 34 Q70 34 60 20 Z"
          fill="${p.main}" stroke="${strokeForBody}" stroke-width="2"/>
    <path d="M55 68 L55 175 Q100 190 145 175 L145 68" fill="none" stroke="${p.trim}" stroke-width="4"/>
    <path d="M60 20 Q100 44 140 20" fill="none" stroke="${p.trim}" stroke-width="5"/>
    <circle cx="100" cy="112" r="26" fill="none" stroke="${p.accent}" stroke-width="2" opacity="0.5"/>
    <text x="100" y="128" text-anchor="middle" font-family="Anton, sans-serif" font-size="46" fill="${p.trim}">${number}</text>
  </svg>`;
}

/* ---------- header / footer injection ---------- */
function currentUser() {
  try { return JSON.parse(localStorage.getItem('njs_user') || 'null'); }
  catch { return null; }
}

function cartCount() {
  try {
    const cart = JSON.parse(localStorage.getItem('njs_cart') || '[]');
    return cart.reduce((sum, i) => sum + i.quantity, 0);
  } catch { return 0; }
}

function renderHeader(activePage = '') {
  const mount = document.getElementById('site-header');
  if (!mount) return;
  const user = currentUser();

  mount.innerHTML = `
    <div class="container">
      <a href="index.html" class="brand"><span class="flag-dot"></span>NAIJA<span class="accent">JERSEY</span></a>
      <nav class="main-nav" id="main-nav">
        <a href="index.html" class="${activePage === 'home' ? 'active' : ''}">Home</a>
        <a href="products.html" class="${activePage === 'products' ? 'active' : ''}">Shop</a>
        <a href="cart.html" class="${activePage === 'cart' ? 'active' : ''}">Cart</a>
        ${user ? `<a href="#" id="logout-link">Log out (${user.name.split(' ')[0]})</a>` : `<a href="login.html" class="${activePage === 'login' ? 'active' : ''}">Log in</a>`}
        ${user && user.role === 'admin' ? `<a href="admin.html" class="${activePage === 'admin' ? 'active' : ''}">Admin</a>` : ''}
      </nav>
      <div class="nav-actions">
        <button class="icon-btn" id="theme-toggle" aria-label="Toggle dark mode">🌓</button>
        <a href="cart.html" class="icon-btn" aria-label="Cart">
          🛒<span class="cart-count" id="cart-count">${cartCount()}</span>
        </a>
        <button class="nav-toggle" id="nav-toggle" aria-label="Menu">☰</button>
      </div>
    </div>`;

  document.getElementById('nav-toggle')?.addEventListener('click', () => {
    document.getElementById('main-nav').classList.toggle('open');
  });

  document.getElementById('logout-link')?.addEventListener('click', (e) => {
    e.preventDefault();
    localStorage.removeItem('njs_token');
    localStorage.removeItem('njs_user');
    showToast('Logged out');
    setTimeout(() => (window.location.href = 'index.html'), 500);
  });
}

function renderFooter() {
  const mount = document.getElementById('site-footer');
  if (!mount) return;
  mount.innerHTML = `
    <div class="container">
      <div class="footer-grid">
        <div>
          <a href="index.html" class="brand"><span class="flag-dot"></span>NAIJA<span class="accent">JERSEY</span></a>
          <p style="margin-top:14px; max-width:32ch;">Official-style Super Eagles kits, delivered nationwide. Green, white, and pride in every stitch.</p>
        </div>
        <div>
          <h5>Shop</h5>
          <a href="products.html?category=home">Home Kits</a>
          <a href="products.html?category=away">Away Kits</a>
          <a href="products.html?category=retro">Retro Kits</a>
          <a href="products.html?category=kids">Kids</a>
        </div>
        <div>
          <h5>Account</h5>
          <a href="login.html">Log in</a>
          <a href="register.html">Create account</a>
          <a href="cart.html">Your cart</a>
        </div>
        <div>
          <h5>Support</h5>
          <p>hello@naijajersey.com</p>
          <p>+234 800 000 0000</p>
          <p>Lagos, Nigeria</p>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© ${new Date().getFullYear()} Naija Jersey Store. Not affiliated with the NFF.</span>
        <span>Made with 💚 for the Super Eagles</span>
      </div>
    </div>`;
}

/* ---------- run on every page ---------- */
document.addEventListener('DOMContentLoaded', () => {
  renderHeader(document.body.dataset.page || '');
  renderFooter();
});
