const authPage = document.querySelector(".auth-page");
const authCard = document.querySelector(".auth-card");
const authForm = document.getElementById("authForm");
const loginTab = document.getElementById("loginTab");
const signupTab = document.getElementById("signupTab");
const authKicker = document.getElementById("authKicker");
const authTitle = document.getElementById("authTitle");
const authSubtitle = document.getElementById("authSubtitle");
const submitText = document.getElementById("submitText");
const submitButton = document.getElementById("submitButton");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const passwordToggle = document.getElementById("passwordToggle");
const formMessage = document.getElementById("formMessage");
const dashboard = document.getElementById("dashboard");
const logoutButton = document.getElementById("logoutButton");
const userName = document.getElementById("userName");
const rememberInput = document.getElementById("remember");
const forgotPassword = document.getElementById("forgotPassword");

let mode = "login";
let database = null;
let firebaseInitializationFailed = false;

function isFirebaseConfigured() {
  return Boolean(
    window.firebase &&
    window.firebaseConfig &&
    window.firebaseConfig.apiKey &&
    window.firebaseConfig.databaseURL &&
    !window.firebaseConfig.apiKey.startsWith("YOUR_") &&
    !window.firebaseConfig.databaseURL.includes("YOUR_PROJECT")
  );
}

try {
  if (isFirebaseConfigured()) {
    firebase.initializeApp(window.firebaseConfig);
    database = firebase.database();
  }
} catch {
  database = null;
  firebaseInitializationFailed = true;
}

async function hashPassword(password) {
  const bytes = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function setMode(nextMode) {
  if (submitButton.disabled || !["login", "signup"].includes(nextMode)) return;
  mode = nextMode;
  const isSignup = mode === "signup";

  authCard.classList.toggle("signup-mode", isSignup);
  loginTab.classList.toggle("active", !isSignup);
  signupTab.classList.toggle("active", isSignup);
  loginTab.setAttribute("aria-selected", String(!isSignup));
  signupTab.setAttribute("aria-selected", String(isSignup));
  loginTab.tabIndex = isSignup ? -1 : 0;
  signupTab.tabIndex = isSignup ? 0 : -1;
  authKicker.textContent = isSignup ? "Create an account" : "Welcome back";
  authTitle.textContent = isSignup ? "Start your workspace" : "Log in to your account";
  authSubtitle.textContent = isSignup
    ? "A few details and you'll be ready."
    : "Enter your details to continue.";
  submitText.textContent = isSignup ? "Create account" : "Log in";
  passwordInput.autocomplete = isSignup ? "new-password" : "current-password";
  passwordInput.placeholder = isSignup ? "At least 8 characters" : "Enter your password";
  clearErrors();
  formMessage.textContent = "";
  (isSignup ? nameInput : emailInput).focus();
}

function clearErrors() {
  ["name", "email", "password"].forEach((field) => {
    const input = document.getElementById(field);
    const error = document.getElementById(`${field}Error`);
    input.classList.remove("invalid");
    input.removeAttribute("aria-invalid");
    input.removeAttribute("aria-describedby");
    error.textContent = "";
  });
  formMessage.textContent = "";
  delete formMessage.dataset.type;
}

function showError(field, message) {
  const input = document.getElementById(field);
  const error = document.getElementById(`${field}Error`);
  input.classList.add("invalid");
  input.setAttribute("aria-invalid", "true");
  input.setAttribute("aria-describedby", `${field}Error`);
  error.textContent = message;
}

function setFormMessage(message, type = "error") {
  formMessage.textContent = message;
  formMessage.dataset.type = type;
}

function validate() {
  clearErrors();
  let valid = true;
  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (mode === "signup" && name.length < 2) {
    showError("name", "Please enter your full name.");
    valid = false;
  }

  if (!email) {
    showError("email", "Email address is required.");
    valid = false;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showError("email", "Enter a valid email address.");
    valid = false;
  }

  if (!password) {
    showError("password", "Password is required.");
    valid = false;
  } else if (mode === "signup" && password.length < 8) {
    showError("password", "Use at least 8 characters.");
    valid = false;
  }

  return valid;
}

function setSubmitting(isSubmitting) {
  authForm.querySelectorAll("input, button").forEach((control) => {
    control.disabled = isSubmitting;
  });
  loginTab.disabled = isSubmitting;
  signupTab.disabled = isSubmitting;
  submitButton.classList.toggle("loading", isSubmitting);
  submitButton.setAttribute("aria-busy", String(isSubmitting));

  if (isSubmitting) {
    submitText.textContent = mode === "signup" ? "Creating account..." : "Logging in...";
  } else {
    submitText.textContent = mode === "signup" ? "Create account" : "Log in";
  }
}

function handleTabKeydown(event) {
  if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
  event.preventDefault();
  const nextMode = mode === "login" ? "signup" : "login";
  setMode(nextMode);
  (nextMode === "login" ? loginTab : signupTab).focus();
}

loginTab.addEventListener("click", () => setMode("login"));
signupTab.addEventListener("click", () => setMode("signup"));
loginTab.addEventListener("keydown", handleTabKeydown);
signupTab.addEventListener("keydown", handleTabKeydown);

passwordToggle.addEventListener("click", () => {
  const isHidden = passwordInput.type === "password";
  passwordInput.type = isHidden ? "text" : "password";
  passwordToggle.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
  passwordToggle.setAttribute("aria-pressed", String(isHidden));
});
passwordToggle.setAttribute("aria-pressed", "false");

forgotPassword.addEventListener("click", async () => {
  clearErrors();
  const email = emailInput.value.trim().toLowerCase();

  if (!email) {
    showError("email", "Enter your email address to reset your password.");
    emailInput.focus();
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showError("email", "Enter a valid email address.");
    emailInput.focus();
    return;
  }

  if (!window.firebase || typeof firebase.auth !== "function") {
    setFormMessage("Password reset requires Firebase Authentication to be loaded.", "info");
    return;
  }

  try {
    await firebase.auth().sendPasswordResetEmail(email);
    setFormMessage("Password reset instructions were sent to your email.", "info");
  } catch (error) {
    const safeResponse = error && (error.code === "auth/user-not-found" || error.code === "auth/invalid-email");
    setFormMessage(
      safeResponse
        ? "If an account exists for this email, reset instructions will be sent."
        : "Could not send reset instructions. Check your connection and try again.",
      "info"
    );
  }
});

["name", "email", "password"].forEach((field) => {
  const input = document.getElementById(field);
  input.addEventListener("input", () => {
    if (input.classList.contains("invalid")) {
      input.classList.remove("invalid");
      input.removeAttribute("aria-invalid");
      input.removeAttribute("aria-describedby");
      document.getElementById(`${field}Error`).textContent = "";
    }
  });
});

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!validate()) {
    authForm.querySelector(".invalid")?.focus();
    return;
  }

  const submittedMode = mode;
  const name = nameInput.value.trim();
  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value;
  const remember = submittedMode === "login" && rememberInput.checked;
  setSubmitting(true);

  try {
    await handleFirebaseSubmit(submittedMode, name, email, password, remember);
  } finally {
    setSubmitting(false);
  }
});

async function handleFirebaseSubmit(submittedMode, name, email, password, remember) {
  if (!database) {
    setFormMessage(
      firebaseInitializationFailed
        ? "Firebase couldn't be initialized. Check the SDK and configuration, then refresh."
        : "Firebase is not configured. Add your web config in firebase-config.js.",
      "info"
    );
    return;
  }

  if (!window.crypto || !crypto.subtle) {
    setFormMessage("Secure password hashing isn't available in this browser or context.");
    return;
  }

  try {
    if (submittedMode === "signup") {
      const existing = await database
        .ref("users")
        .orderByChild("email")
        .equalTo(email)
        .once("value");

      if (existing.exists()) {
        setFormMessage("An account with this email already exists.");
        return;
      }

      const passwordHash = await hashPassword(password);
      await database.ref("users").push({
        name,
        email,
        passwordHash,
        createdAt: firebase.database.ServerValue.TIMESTAMP
      });
      signIn(name, false);
      return;
    }

    const passwordHash = await hashPassword(password);
    const snapshot = await database
      .ref("users")
      .orderByChild("email")
      .equalTo(email)
      .once("value");

    if (!snapshot.exists()) {
      setFormMessage("Email or password is incorrect.");
      return;
    }

    let matchedUser = null;
    snapshot.forEach((child) => {
      const user = child.val();
      if (user && user.passwordHash === passwordHash) matchedUser = user;
    });

    if (!matchedUser) {
      setFormMessage("Email or password is incorrect.");
      return;
    }

    signIn(
      typeof matchedUser.name === "string" && matchedUser.name.trim()
        ? matchedUser.name
        : "friend",
      remember
    );
  } catch (error) {
    const denied = error && (error.code === "PERMISSION_DENIED" || /permission/i.test(error.message || ""));
    setFormMessage(
      denied
        ? "Database access was denied. Enable demo read/write rules."
        : "Could not complete the request. Check your connection and try again."
    );
  }
}

function signIn(name, remember) {
  try {
    sessionStorage.setItem("nimbus_session", name);
    if (remember) {
      localStorage.setItem("nimbus_remember", name);
    } else {
      localStorage.removeItem("nimbus_remember");
    }
  } catch {
    setFormMessage("You are signed in, but this browser couldn't save your session.");
  }
  showDashboard(name);
}

function showDashboard(name) {
  userName.textContent = name.split(" ")[0];
  authPage.classList.add("hidden");
  dashboard.classList.add("active");
  dashboard.setAttribute("aria-hidden", "false");
  logoutButton.focus();
}

logoutButton.addEventListener("click", () => {
  let storageUnavailable = false;
  try {
    sessionStorage.removeItem("nimbus_session");
    localStorage.removeItem("nimbus_remember");
  } catch {
    storageUnavailable = true;
  }
  dashboard.classList.remove("active");
  dashboard.setAttribute("aria-hidden", "true");
  authPage.classList.remove("hidden");
  authForm.reset();
  setMode("login");
  if (storageUnavailable) {
    setFormMessage("You were logged out, but this browser couldn't clear the saved session.");
  }
});

let existingSession = null;
let rememberedSession = null;
try {
  existingSession = sessionStorage.getItem("nimbus_session");
  rememberedSession = localStorage.getItem("nimbus_remember");
} catch {
  // Storage can be unavailable in privacy modes or restricted contexts.
}
if (existingSession || rememberedSession) {
  showDashboard(existingSession || rememberedSession);
} else if (window.matchMedia("(min-width: 681px)").matches) {
  window.requestAnimationFrame(() => emailInput.focus());
}
