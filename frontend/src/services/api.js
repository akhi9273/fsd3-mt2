const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "https://project1-backend-st89.onrender.com/api";

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed (${res.status})`);
  }
  if (res.status === 204) return null;
  return res.json();
}

export function fetchDashboard() {
  return request("/dashboard");
}

export function fetchItems(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "" && value !== "All") {
      params.set(key, value);
    }
  });
  const qs = params.toString();
  return request(qs ? `/items?${qs}` : "/items");
}

export function createItem(payload) {
  return request("/items", { method: "POST", body: JSON.stringify(payload) });
}

export function updateItemStatus(id, payload) {
  return request(`/items/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deleteItem(id) {
  return request(`/items/${id}`, { method: "DELETE" });
}
