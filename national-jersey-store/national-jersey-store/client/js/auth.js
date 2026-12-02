/* ==========================================================================
   auth.js — login, register, and simple route guards
   ========================================================================== */

function saveSession(token, user) {
  localStorage.setItem('njs_token', token);
  localStorage.setItem('njs_user', JSON.stringify(user));
}

function getToken() {
  return localStorage.getItem('njs_token');
}

function requireAuth(redirectTo = 'login.html') {
  if (!getToken()) {
    window.location.href = redirectTo;
    return false;
  }
  return true;
}

function requireAdmin() {
  const user = currentUser();
  if (!getToken() || !user || user.role !== 'admin') {
    window.location.href = 'login.html';
    return false;
  }
  return true;
}

function showFormError(el, message) {
  el.textContent = message;
  el.classList.add('show');
}

function hideFormError(el) {
  el.classList.remove('show');
}

document.addEventListener('DOMContentLoaded', () => {
  /* ---------- Register form ---------- */
  const registerForm = document.getElementById('register-form');
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const errorBox = document.getElementById('form-error');
      hideFormError(errorBox);

      const name = document.getElementById('reg-name').value.trim();
      const email = document.getElementById('reg-email').value.trim();
      const phone = document.getElementById('reg-phone').value.trim();
      const address = document.getElementById('reg-address').value.trim();
      const password = document.getElementById('reg-password').value;
      const confirm = document.getElementById('reg-confirm').value;

      if (password !== confirm) {
        return showFormError(errorBox, 'Passwords do not match');
      }

      const submitBtn = registerForm.querySelector('button[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Creating account…';

      try {
        const res = await fetch(`${API_BASE}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, phone, address, password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Registration failed');

        saveSession(data.token, data.user);
        showToast('Welcome to Naija Jersey Store!');
        setTimeout(() => (window.location.href = 'products.html'), 500);
      } catch (err) {
        showFormError(errorBox, err.message);
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Create account';
      }
    });
  }

  /* ---------- Login form ---------- */
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const errorBox = document.getElementById('form-error');
      hideFormError(errorBox);

      const email = document.getElementById('login-email').value.trim();
      const password = document.getElementById('login-password').value;

      const submitBtn = loginForm.querySelector('button[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Logging in…';

      try {
        const res = await fetch(`${API_BASE}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Login failed');

        saveSession(data.token, data.user);
        showToast(`Welcome back, ${data.user.name.split(' ')[0]}!`);
        setTimeout(() => {
          window.location.href = data.user.role === 'admin' ? 'admin.html' : 'products.html';
        }, 500);
      } catch (err) {
        showFormError(errorBox, err.message);
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Log in';
      }
    });
  }
});
