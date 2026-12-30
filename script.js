const modal = document.getElementById("auth-modal");
const closeBtn = document.getElementById("close-modal");
const authFormView = document.getElementById("auth-form-view");
const authSuccessView = document.getElementById("auth-success-view");
const authForm = document.getElementById("auth-form");
const authTitle = document.getElementById("auth-title");
const nameField = document.getElementById("name-field");
const nameInput = document.getElementById("auth-name");
const emailInput = document.getElementById("auth-email");
const passwordInput = document.getElementById("auth-password");
const togglePasswordBtn = document.getElementById("toggle-password");
const submitBtn = document.getElementById("submit-btn");
const formError = document.getElementById("form-error");
const footnote = document.getElementById("modal-footnote");
const successTitle = document.getElementById("success-title");
const successText = document.getElementById("success-text");
const signoutBtn = document.getElementById("signout-btn");
const tabs = document.querySelectorAll(".auth-tab");
const yearEl = document.getElementById("year");
const themeToggle = document.getElementById("theme-toggle");

const THEME_STORAGE_KEY = "unify-theme";
const darkMediaQuery = window.matchMedia
  ? window.matchMedia("(prefers-color-scheme: dark)")
  : null;

function applyTheme(theme) {
  const next = theme === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", next);

  if (themeToggle) {
    const isDark = next === "dark";
    themeToggle.setAttribute("aria-pressed", String(isDark));
    themeToggle.setAttribute(
      "aria-label",
      isDark ? "Switch to light mode" : "Switch to dark mode"
    );
    themeToggle.setAttribute(
      "title",
      isDark ? "Switch to light mode" : "Switch to dark mode"
    );
  }
}

function getSavedTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === "dark" || saved === "light" ? saved : null;
  } catch {
    return null;
  }
}

applyTheme(
  document.documentElement.getAttribute("data-theme") ||
    (darkMediaQuery && darkMediaQuery.matches ? "dark" : "light")
);

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";
    applyTheme(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors (e.g., restricted browser contexts)
    }
  });
}

if (darkMediaQuery && typeof darkMediaQuery.addEventListener === "function") {
  darkMediaQuery.addEventListener("change", (event) => {
    if (!getSavedTheme()) {
      applyTheme(event.matches ? "dark" : "light");
    }
  });
}

if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

let currentMode = "login";
let lastTrigger = null;

function setMode(mode) {
  currentMode = mode === "signup" ? "signup" : "login";
  const isSignup = currentMode === "signup";

  tabs.forEach((tab) => {
    const active = tab.dataset.mode === currentMode;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", String(active));
  });

  nameField.hidden = !isSignup;
  nameInput.required = isSignup;
  authTitle.textContent = isSignup ? "Create your account" : "Welcome to Unify";
  submitBtn.textContent = isSignup ? "Sign up & chat" : "Log in & chat";
  passwordInput.setAttribute(
    "autocomplete",
    isSignup ? "new-password" : "current-password"
  );
  passwordInput.placeholder = isSignup
    ? "At least 6 characters"
    : "Enter your password";

  footnote.innerHTML = isSignup
    ? 'Already have an account? <button type="button" class="inline-link" data-switch-mode="login">Log in</button>'
    : 'New here? <button type="button" class="inline-link" data-switch-mode="signup">Create an account</button>';

  const switchBtn = footnote.querySelector("[data-switch-mode]");
  switchBtn.addEventListener("click", () => setMode(switchBtn.dataset.switchMode));

  clearError();
}

function showError(message) {
  formError.textContent = message;
  formError.hidden = false;
}

function clearError() {
  formError.textContent = "";
  formError.hidden = true;
}

function openModal(mode, triggerEl) {
  lastTrigger = triggerEl || document.activeElement;
  authFormView.hidden = false;
  authSuccessView.hidden = true;
  setMode(mode);
  modal.hidden = false;
  document.body.style.overflow = "hidden";

  requestAnimationFrame(() => {
    if (currentMode === "signup") {
      nameInput.focus();
    } else {
      emailInput.focus();
    }
  });
}

function closeModal() {
  modal.hidden = true;
  document.body.style.overflow = "";
  if (lastTrigger && typeof lastTrigger.focus === "function") {
    lastTrigger.focus();
  }
}

document.querySelectorAll("[data-open-auth]").forEach((btn) => {
  btn.addEventListener("click", () => {
    openModal(btn.dataset.openAuth || "login", btn);
  });
});

tabs.forEach((tab) => {
  tab.addEventListener("click", () => setMode(tab.dataset.mode));
});

closeBtn.addEventListener("click", closeModal);

modal.addEventListener("click", (event) => {
  if (event.target === modal) {
    closeModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !modal.hidden) {
    closeModal();
  }
});

togglePasswordBtn.addEventListener("click", () => {
  const isHidden = passwordInput.type === "password";
  passwordInput.type = isHidden ? "text" : "password";
  togglePasswordBtn.textContent = isHidden ? "Hide" : "Show";
  togglePasswordBtn.setAttribute(
    "aria-label",
    isHidden ? "Hide password" : "Show password"
  );
});

authForm.addEventListener("submit", (event) => {
  event.preventDefault();
  clearError();

  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (currentMode === "signup" && name.length < 2) {
    showError("Please enter your name.");
    nameInput.focus();
    return;
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showError("Please enter a valid email address.");
    emailInput.focus();
    return;
  }

  if (password.length < 6) {
    showError("Password must be at least 6 characters.");
    passwordInput.focus();
    return;
  }

  const displayName = currentMode === "signup" ? name : email.split("@")[0];
  successTitle.textContent = `Welcome, ${displayName}`;
  successText.textContent =
    currentMode === "signup"
      ? "Your account preview is ready. You can start chatting."
      : "You’re signed in for this preview session.";

  authFormView.hidden = true;
  authSuccessView.hidden = false;
  authForm.reset();
  passwordInput.type = "password";
  togglePasswordBtn.textContent = "Show";
});

signoutBtn.addEventListener("click", () => {
  authSuccessView.hidden = true;
  authFormView.hidden = false;
  setMode("login");
});
