const authPage = document.querySelector(".auth-page");
const authCard = document.querySelector(".auth-card");
const authForm = document.getElementById("authForm");
const loginTab = document.getElementById("loginTab");
const signupTab = document.getElementById("signupTab");
const authKicker = document.getElementById("authKicker");
const authTitle = document.getElementById("authTitle");
const authSubtitle = document.getElementById("authSubtitle");
const submitText = document.getElementById("submitText");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const passwordToggle = document.getElementById("passwordToggle");
const formMessage = document.getElementById("formMessage");
const dashboard = document.getElementById("dashboard");
const logoutButton = document.getElementById("logoutButton");
const userName = document.getElementById("userName");

let mode = "login";

function setMode(nextMode) {
  mode = nextMode;
  const isSignup = mode === "signup";

  authCard.classList.toggle("signup-mode", isSignup);
  loginTab.classList.toggle("active", !isSignup);
  signupTab.classList.toggle("active", isSignup);
  loginTab.setAttribute("aria-selected", String(!isSignup));
  signupTab.setAttribute("aria-selected", String(isSignup));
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
}

function clearErrors() {
  ["name", "email", "password"].forEach((field) => {
    const input = document.getElementById(field);
    const error = document.getElementById(`${field}Error`);
    input.classList.remove("invalid");
    error.textContent = "";
  });
  formMessage.textContent = "";
}

function showError(field, message) {
  const input = document.getElementById(field);
  const error = document.getElementById(`${field}Error`);
  input.classList.add("invalid");
  error.textContent = message;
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

loginTab.addEventListener("click", () => setMode("login"));
signupTab.addEventListener("click", () => setMode("signup"));

passwordToggle.addEventListener("click", () => {
  const isHidden = passwordInput.type === "password";
  passwordInput.type = isHidden ? "text" : "password";
  passwordToggle.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
});

document.getElementById("forgotPassword").addEventListener("click", () => {
  formMessage.style.color = "var(--purple)";
  formMessage.textContent = "Password reset instructions would be sent to your email.";
});

authForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!validate()) return;

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (mode === "signup") {
    const name = nameInput.value.trim();
    localStorage.setItem("nimbus_user", JSON.stringify({ name, email, password }));
    signIn(name);
    return;
  }

  const saved = localStorage.getItem("nimbus_user");
  if (!saved) {
    formMessage.textContent = "No account found. Create an account to get started.";
    formMessage.style.color = "var(--danger)";
    return;
  }

  const user = JSON.parse(saved);
  if (user.email.toLowerCase() !== email.toLowerCase() || user.password !== password) {
    formMessage.textContent = "Email or password is incorrect.";
    formMessage.style.color = "var(--danger)";
    return;
  }

  signIn(user.name);
});

function signIn(name) {
  const remember = document.getElementById("remember").checked;
  sessionStorage.setItem("nimbus_session", name);
  if (remember) {
    localStorage.setItem("nimbus_remember", name);
  } else {
    localStorage.removeItem("nimbus_remember");
  }
  showDashboard(name);
}

function showDashboard(name) {
  userName.textContent = name.split(" ")[0];
  authPage.classList.add("hidden");
  dashboard.classList.add("active");
  dashboard.setAttribute("aria-hidden", "false");
}

logoutButton.addEventListener("click", () => {
  sessionStorage.removeItem("nimbus_session");
  localStorage.removeItem("nimbus_remember");
  dashboard.classList.remove("active");
  dashboard.setAttribute("aria-hidden", "true");
  authPage.classList.remove("hidden");
  authForm.reset();
  setMode("login");
});

const existingSession = sessionStorage.getItem("nimbus_session");
const rememberedSession = localStorage.getItem("nimbus_remember");
if (existingSession || rememberedSession) {
  showDashboard(existingSession || rememberedSession);
}
