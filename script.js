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

function setMode(nextMode) {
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

forgotPassword.addEventListener("click", () => {
  setFormMessage("Password reset instructions would be sent to your email.", "info");
});

["name", "email", "password"].forEach((field) => {
  const input = document.getElementById(field);
  input.addEventListener("input", () => {
    if (!input.classList.contains("invalid")) return;
    input.classList.remove("invalid");
    input.removeAttribute("aria-invalid");
    input.removeAttribute("aria-describedby");
    document.getElementById(`${field}Error`).textContent = "";
  });
});

authForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!validate()) {
    authForm.querySelector(".invalid")?.focus();
    return;
  }

  const email = emailInput.value.trim();
  const password = passwordInput.value;
  submitButton.disabled = true;
  submitButton.classList.add("loading");
  submitButton.setAttribute("aria-busy", "true");
  submitText.textContent = mode === "signup" ? "Creating account..." : "Logging in...";

  window.setTimeout(() => {
    if (mode === "signup") {
      const name = nameInput.value.trim();
      try {
        localStorage.setItem(
          "nimbus_user",
          JSON.stringify({ name, email: email.toLowerCase(), password })
        );
        signIn(name);
      } catch {
        setFormMessage("We couldn't save your account in this browser.");
      } finally {
        resetSubmitButton();
      }
      return;
    }

    try {
      const saved = localStorage.getItem("nimbus_user");
      if (!saved) {
        setFormMessage("No account found. Create an account to get started.");
        return;
      }

      const user = JSON.parse(saved);
      if (!user || typeof user.email !== "string" || typeof user.password !== "string") {
        setFormMessage("Saved account data is unavailable. Please create a new account.");
        return;
      }
      if (user.email.toLowerCase() !== email.toLowerCase() || user.password !== password) {
        setFormMessage("Email or password is incorrect.");
        return;
      }

      signIn(typeof user.name === "string" ? user.name : "friend");
    } catch {
      setFormMessage("Saved account data is unavailable. Please create a new account.");
    } finally {
      resetSubmitButton();
    }
  }, 450);
});

function resetSubmitButton() {
  submitButton.disabled = false;
  submitButton.classList.remove("loading");
  submitButton.removeAttribute("aria-busy");
  submitText.textContent = mode === "signup" ? "Create account" : "Log in";
}

function signIn(name) {
  const remember = rememberInput.checked;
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
  try {
    sessionStorage.removeItem("nimbus_session");
    localStorage.removeItem("nimbus_remember");
  } catch {
    // The UI will still return to the login screen.
  }
  dashboard.classList.remove("active");
  dashboard.setAttribute("aria-hidden", "true");
  authPage.classList.remove("hidden");
  authForm.reset();
  setMode("login");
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
