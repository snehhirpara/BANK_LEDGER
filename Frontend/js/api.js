/*
 * API configuration
 * Local development: leave the default URL.
 * Deployment: set window.BANK_LEDGER_API_URL before this file is loaded,
 * or replace the default with your deployed backend URL (ending in /api).
 */
const DEFAULT_API_BASE = ["localhost", "127.0.0.1"].includes(window.location.hostname)
  ? "http://localhost:3000/api"
  : "https://bank-ledger-5ni5.onrender.com/api";
const API_BASE = (window.BANK_LEDGER_API_URL || DEFAULT_API_BASE).replace(/\/$/, "");

function getAuthToken() {
  return localStorage.getItem("token");
}

function setAuthToken(token) {
  if (token) localStorage.setItem("token", token);
}

function clearAuthToken() {
  localStorage.removeItem("token");
}

async function apiRequest(endpoint, options = {}) {
  const token = getAuthToken();
  const headers = {
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  let response;
  try {
    response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
      credentials: "include",
    });
  } catch (error) {
    throw new Error(`Cannot connect to the server. Check that the backend is running and API URL is correct (${API_BASE}).`);
  }

  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json().catch(() => ({}))
    : { message: await response.text().catch(() => "") };

  if (!response.ok) {
    if (response.status === 401 && !endpoint.startsWith("/auth/login") && !endpoint.startsWith("/auth/register")) {
      clearAuthToken();
    }
    throw new Error(data.message || `Request failed (${response.status})`);
  }
  return data;
}

function requireLogin() {
  if (!getAuthToken()) {
    window.location.replace("index.html");
    return false;
  }
  return true;
}

function formatCurrency(value, currency = "INR") {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return `${currency} 0.00`;
  return new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 2 }).format(amount);
}
