const API = '/api';

function showPage(id) {
  document.querySelectorAll('.page').forEach((el) => el.classList.add('hidden'));
  const page = document.getElementById(id);
  if (page) page.classList.remove('hidden');
}

function showMessage(elId, text, type) {
  const el = document.getElementById(elId);
  if (!el) return;
  el.textContent = text;
  el.className = 'message ' + (type === 'error' ? 'error' : 'success');
  el.classList.remove('hidden');
}

function hideMessage(elId) {
  const el = document.getElementById(elId);
  if (el) el.classList.add('hidden');
}

function setUserNav(loggedIn, username) {
  const nav = document.getElementById('user-nav');
  const welcome = document.getElementById('welcome-user');
  if (loggedIn && username) {
    welcome.textContent = `Hi, ${username}`;
    nav.classList.remove('hidden');
  } else {
    nav.classList.add('hidden');
  }
}

function handleHash() {
  const hash = (window.location.hash || '#home').slice(1).toLowerCase();
  if (hash === 'dashboard' || hash === 'logout') {
    showPage('page-dashboard');
    setUserNav(true, localStorage.getItem('kodbanking_username') || 'User');
    if (hash === 'logout') {
      fetch(API + '/logout', { method: 'POST', credentials: 'include' }).then(() => {
        localStorage.removeItem('kodbanking_username');
        setUserNav(false);
        showPage('page-home');
        window.location.hash = 'home';
      });
      return;
    }
    const uname = localStorage.getItem('kodbanking_username');
    if (document.getElementById('dashboard-username')) {
      document.getElementById('dashboard-username').textContent = uname || 'User';
    }
    return;
  }
  if (hash === 'register') {
    showPage('page-register');
    return;
  }
  if (hash === 'login') {
    showPage('page-login');
    return;
  }
  const username = localStorage.getItem('kodbanking_username');
  if (username) {
    showPage('page-dashboard');
    setUserNav(true, username);
    document.getElementById('dashboard-username').textContent = username;
  } else {
    showPage('page-home');
    setUserNav(false);
  }
}

// Register
document.getElementById('form-register').addEventListener('submit', async (e) => {
  e.preventDefault();
  hideMessage('register-message');
  const form = e.target;
  const payload = {
    username: form.username.value.trim(),
    email: form.email.value.trim(),
    password: form.password.value,
    phone: form.phone?.value?.trim() || undefined,
  };
  try {
    const res = await fetch(API + '/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      credentials: 'include',
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.success) {
      showMessage('register-message', 'Registration successful. You can login now.', 'success');
      form.reset();
    } else {
      showMessage('register-message', data.message || 'Registration failed', 'error');
    }
  } catch (err) {
    showMessage('register-message', 'Network error. Try again.', 'error');
  }
});

// Login
document.getElementById('form-login').addEventListener('submit', async (e) => {
  e.preventDefault();
  hideMessage('login-message');
  const form = e.target;
  const payload = { username: form.username.value.trim(), password: form.password.value };
  try {
    const res = await fetch(API + '/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      credentials: 'include',
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.success) {
      localStorage.setItem('kodbanking_username', data.user?.username || form.username.value.trim());
      showMessage('login-message', 'Login successful. Redirecting...', 'success');
      setTimeout(() => {
        window.location.hash = 'dashboard';
        handleHash();
      }, 500);
    } else {
      showMessage('login-message', data.message || 'Login failed', 'error');
    }
  } catch (err) {
    showMessage('login-message', 'Network error. Try again.', 'error');
  }
});

// Check Balance
document.getElementById('btn-balance').addEventListener('click', async () => {
  const resultEl = document.getElementById('balance-result');
  resultEl.classList.add('hidden');
  try {
    const res = await fetch(API + '/getBalance', { credentials: 'include' });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.success) {
      const balance = data.balance != null ? Number(data.balance) : 0;
      resultEl.textContent = `Your balance is: $${balance.toLocaleString()}`;
      resultEl.classList.remove('hidden');
      resultEl.classList.add('celebrate');
      setTimeout(() => resultEl.classList.remove('celebrate'), 600);
    } else {
      resultEl.textContent = data.message || 'Could not load balance.';
      resultEl.className = 'balance-result';
      resultEl.classList.remove('hidden');
    }
  } catch (err) {
    resultEl.textContent = 'Network error. Try again.';
    resultEl.className = 'balance-result';
    resultEl.classList.remove('hidden');
  }
});

// Logout button in header
document.getElementById('btn-logout').addEventListener('click', () => {
  window.location.hash = 'logout';
  handleHash();
});

window.addEventListener('hashchange', handleHash);
handleHash();
