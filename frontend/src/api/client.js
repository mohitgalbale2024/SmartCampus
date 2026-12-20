const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5001/api"
).replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(message, { status = 0, errors = [] } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

export const apiRequest = async (
  path,
  { method = "GET", body, token } = {}
) => {
  const headers = {
    Accept: "application/json",
  };
  const isFormData = body instanceof FormData;

  if (body !== undefined && !isFormData) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body:
        body === undefined
          ? undefined
          : isFormData
            ? body
            : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Unable to reach the SmartCampus server.");
  }

  let result;
  try {
    result = await response.json();
  } catch {
    throw new ApiError("The server returned an invalid response.", {
      status: response.status,
    });
  }

  if (!response.ok) {
    if (response.status === 401 && token) {
      window.dispatchEvent(new Event("smartcampus:unauthorized"));
    }

    throw new ApiError(result.message || "The request could not be completed.", {
      status: response.status,
      errors: Array.isArray(result.errors) ? result.errors : [],
    });
  }

  return result;
};
