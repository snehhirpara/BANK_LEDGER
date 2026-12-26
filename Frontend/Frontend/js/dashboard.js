if (!requireLogin()) throw new Error("Login required");

const accountsList = document.getElementById("accountsList");
const fromAccountSelect = document.getElementById("fromAccount");
const pageMessage = document.getElementById("pageMessage");
let currentAccounts = [];

function showMessage(element, message, type = "error") {
  element.textContent = message;
  element.className = `message ${type}`;
}

function newIdempotencyKey() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") return window.crypto.randomUUID();
  return `bank-ledger-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

document.getElementById("createAccountButton").addEventListener("click", createAccount);
document.getElementById("refreshButton").addEventListener("click", loadDashboard);
document.getElementById("logoutButton").addEventListener("click", logout);
document.getElementById("transferForm").addEventListener("submit", submitTransfer);

async function createAccount() {
  const button = document.getElementById("createAccountButton");
  button.disabled = true;
  try {
    // Backend createAccountController creates the account from req.user; no body is required.
    await apiRequest("/accounts/", { method: "POST" });
    showMessage(pageMessage, "Your new account was created.", "success");
    await loadDashboard();
  } catch (error) {
    showMessage(pageMessage, error.message);
  } finally {
    button.disabled = false;
  }
}

async function loadDashboard() {
  accountsList.innerHTML = '<p class="muted">Loading accounts…</p>';
  try {
    const data = await apiRequest("/accounts/");
    currentAccounts = Array.isArray(data.accounts) ? data.accounts : [];
    if (!currentAccounts.length) {
      accountsList.innerHTML = '<div class="empty-state"><strong>No accounts yet</strong><p>Create your first account to get started.</p></div>';
      fromAccountSelect.innerHTML = '<option value="">Create an account first</option>';
      return;
    }

    fromAccountSelect.innerHTML = '<option value="">Select your account</option>' + currentAccounts.map((account) =>
      `<option value="${escapeHtml(account._id)}">${escapeHtml(account._id)} · ${escapeHtml(account.status || "ACTIVE")}</option>`
    ).join("");

    const cards = await Promise.all(currentAccounts.map(async (account) => {
      let balanceText = "Balance unavailable";
      try {
        const result = await apiRequest(`/accounts/balance/${encodeURIComponent(account._id)}`);
        balanceText = formatCurrency(result.balance ?? 0, account.currency || "INR");
      } catch (error) {
        balanceText = error.message;
      }
      return `<article class="account-box">
        <div class="account-top"><span class="account-label">BANK ACCOUNT</span><span class="status-pill ${String(account.status).toLowerCase()}">${escapeHtml(account.status || "ACTIVE")}</span></div>
        <p class="acc-balance">${escapeHtml(balanceText)}</p>
        <p class="acc-id">Account ID</p><div class="account-id-row"><code>${escapeHtml(account._id)}</code><button type="button" class="copy-button" data-copy="${escapeHtml(account._id)}" aria-label="Copy account ID">Copy</button></div>
        <p class="account-currency">Currency: ${escapeHtml(account.currency || "INR")}</p>
      </article>`;
    }));
    accountsList.innerHTML = cards.join("");
    accountsList.querySelectorAll("[data-copy]").forEach((button) => button.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(button.dataset.copy); button.textContent = "Copied"; setTimeout(() => button.textContent = "Copy", 1200); }
      catch { showMessage(pageMessage, "Could not copy. Select the account ID and copy it manually."); }
    }));
  } catch (error) {
    accountsList.innerHTML = `<p class="message error">${escapeHtml(error.message)}</p>`;
  }
}

async function submitTransfer(event) {
  event.preventDefault();
  const message = document.getElementById("transferMessage");
  const button = document.getElementById("transferButton");
  const fromAccount = fromAccountSelect.value;
  const toAccount = document.getElementById("toAccount").value.trim();
  const amount = Number(document.getElementById("amount").value);
  if (!fromAccount) return showMessage(message, "Please select one of your accounts.");
  if (!toAccount) return showMessage(message, "Please enter the recipient account ID.");
  if (fromAccount === toAccount) return showMessage(message, "Sender and recipient accounts must be different.");
  if (!Number.isFinite(amount) || amount <= 0) return showMessage(message, "Enter an amount greater than zero.");

  button.disabled = true;
  button.textContent = "Processing transfer…";
  try {
    // Backend transaction schema/controller uses the exact lowercase key: idempotencykey.
    const result = await apiRequest("/transactions/", {
      method: "POST",
      body: JSON.stringify({ fromAccount, toAccount, amount, idempotencykey: newIdempotencyKey() }),
    });
    showMessage(message, result.message || "Transfer completed successfully.", "success");
    document.getElementById("transferForm").reset();
    await loadDashboard();
  } catch (error) {
    showMessage(message, error.message);
  } finally {
    button.disabled = false;
    button.textContent = "Review & transfer →";
  }
}

async function logout() {
  // The uploaded backend has a route typo: POST /auth/login is registered twice,
  // so POST /auth/logout currently does not exist. Clear the browser token locally.
  // The backend must fix that route for server-side token blacklisting to work.
  clearAuthToken();
  window.location.replace("index.html");
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
}

loadDashboard();
