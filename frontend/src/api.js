const API_URL = import.meta.env.VITE_API_URL;

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(
      error.detail || `API request failed: ${response.status}`
    );
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export const inventoryApi = {
  getAll: () => request("/inventory"),

  getOne: (id) => request(`/inventory/${id}`),

  create: (item) =>
    request("/inventory", {
      method: "POST",
      body: JSON.stringify(item),
    }),

  update: (id, item) =>
    request(`/inventory/${id}`, {
      method: "PUT",
      body: JSON.stringify(item),
    }),

  delete: (id) =>
    request(`/inventory/${id}`, {
      method: "DELETE",
    }),
};