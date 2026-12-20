import { apiRequest } from "./client";

export const getActiveItems = () => apiRequest("/items");

export const getItemById = (id) => apiRequest(`/items/${encodeURIComponent(id)}`);

export const getMyItems = (token) =>
  apiRequest("/items/mine", { token });

export const createItem = (formData, token) =>
  apiRequest("/items", {
    method: "POST",
    body: formData,
    token,
  });
