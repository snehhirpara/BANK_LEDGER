const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const authMessage = document.getElementById("authMessage");
const loginTab = document.getElementById("loginTab");
const registerTab = document.getElementById("registerTab");

function showAuthMessage(message, type = "error") {
  authMessage.textContent = message;
  authMessage.className = `message ${type}`;
}

function switchTab(tab) {
  const isLogin = tab === "login";
  loginForm.hidden = !isLogin;
  registerForm.hidden = isLogin;
  loginTab.classList.toggle("active", isLogin);
  registerTab.classList.toggle("active", !isLogin);
  loginTab.setAttribute("aria-selected", String(isLogin));
  registerTab.setAttribute("aria-selected", String(!isLogin));
  authMessage.textContent = "";
  authMessage.className = "message";
}

loginTab.addEventListener("click", () => switchTab("login"));
registerTab.addEventListener("click", () => switchTab("register"));

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = document.getElementById("loginButton");
  button.disabled = true;
  button.textContent = "Signing in…";
  try {
    const data = await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: document.getElementById("loginEmail").value.trim(),
        password: document.getElementById("loginPassword").value,
      }),
    });
    if (!data.token) throw new Error("Login response did not include a token. Check the backend login response.");
    setAuthToken(data.token);
    window.location.replace("dashboard.html");
  } catch (error) {
    showAuthMessage(error.message);
  } finally {
    button.disabled = false;
    button.innerHTML = 'Sign in <span aria-hidden="true">→</span>';
  }
});

registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = document.getElementById("registerButton");
  const password = document.getElementById("regPassword").value;
  if (password.length < 6) return showAuthMessage("Password must contain at least 6 characters.");
  button.disabled = true;
  button.textContent = "Creating account…";
  try {
    const data = await apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify({
        name: document.getElementById("regName").value.trim(),
        email: document.getElementById("regEmail").value.trim(),
        password,
      }),
    });
    if (!data.token) throw new Error("Registration succeeded without a token. Please sign in.");
    setAuthToken(data.token);
    showAuthMessage("Account created. Opening your dashboard…", "success");
    window.location.replace("dashboard.html");
  } catch (error) {
    showAuthMessage(error.message);
  } finally {
    button.disabled = false;
    button.innerHTML = 'Create account <span aria-hidden="true">→</span>';
  }
});

if (getAuthToken()) window.location.replace("dashboard.html");
