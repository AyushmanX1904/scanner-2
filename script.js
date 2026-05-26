const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const showLoginBtn = document.getElementById('show-login');
const showRegisterBtn = document.getElementById('show-register');
const authSection = document.getElementById('auth-section');
const appSection = document.getElementById('app-section');
const messageEl = document.getElementById('message');
const userNameEl = document.getElementById('user-name');
const logoutBtn = document.getElementById('logout-btn');

const storageKey = 'thiranexUser';
const sessionKey = 'thiranexSession';
const saltRounds = 10;

function sanitizeInput(value) {
  if (typeof value !== 'string') return '';
  return value.trim().replace(/[<>"'%;)(&+]/g, '');
}

function showMessage(text, type = 'success') {
  messageEl.textContent = text;
  messageEl.className = `message ${type}`;
}

function setSession(email) {
  sessionStorage.setItem(sessionKey, email);
}

function clearSession() {
  sessionStorage.removeItem(sessionKey);
}

function getSession() {
  return sessionStorage.getItem(sessionKey);
}

function getUserRecord() {
  const json = localStorage.getItem(storageKey);
  return json ? JSON.parse(json) : null;
}

function saveUserRecord(record) {
  localStorage.setItem(storageKey, JSON.stringify(record));
}

function showApp(email) {
  authSection.classList.add('hidden');
  appSection.classList.add('visible');
  userNameEl.textContent = email;
  showMessage('You are logged in. Use logout when you are done.', 'success');
}

function showAuth() {
  authSection.classList.remove('hidden');
  appSection.classList.remove('visible');
}

function toggleTab(showLogin) {
  loginForm.classList.toggle('hidden', !showLogin);
  registerForm.classList.toggle('hidden', showLogin);
  showLoginBtn.classList.toggle('active', showLogin);
  showRegisterBtn.classList.toggle('active', !showLogin);
  messageEl.textContent = '';
}

showLoginBtn.addEventListener('click', () => toggleTab(true));
showRegisterBtn.addEventListener('click', () => toggleTab(false));

registerForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const email = sanitizeInput(document.getElementById('register-email').value.toLowerCase());
  const password = sanitizeInput(document.getElementById('register-password').value);
  const confirm = sanitizeInput(document.getElementById('register-confirm').value);

  if (!email || !password || !confirm) {
    showMessage('All fields are required.', 'error');
    return;
  }
  if (!email.includes('@') || email.length < 5) {
    showMessage('Enter a valid email address.', 'error');
    return;
  }
  if (password.length < 8) {
    showMessage('Password must be at least 8 characters.', 'error');
    return;
  }
  if (password !== confirm) {
    showMessage('Passwords do not match.', 'error');
    return;
  }

  const existing = getUserRecord();
  if (existing && existing.email === email) {
    showMessage('This email is already registered.', 'error');
    return;
  }

  try {
    const hash = await bcrypt.hash(password, saltRounds);
    saveUserRecord({ email, hash });
    setSession(email);
    showApp(email);
  } catch (error) {
    showMessage('Registration failed. Try again.', 'error');
  }
});

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const email = sanitizeInput(document.getElementById('login-email').value.toLowerCase());
  const password = sanitizeInput(document.getElementById('login-password').value);

  if (!email || !password) {
    showMessage('All fields are required.', 'error');
    return;
  }

  const record = getUserRecord();
  if (!record || record.email !== email) {
    showMessage('No matching account found.', 'error');
    return;
  }

  const valid = await bcrypt.compare(password, record.hash);
  if (!valid) {
    showMessage('Invalid credentials.', 'error');
    return;
  }

  setSession(email);
  showApp(email);
});

logoutBtn.addEventListener('click', () => {
  clearSession();
  showAuth();
  toggleTab(true);
  showMessage('Logged out successfully.', 'success');
});

window.addEventListener('DOMContentLoaded', () => {
  const activeEmail = getSession();
  if (activeEmail) {
    showApp(activeEmail);
  }
});
