import axios from "axios";

const apiClient = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8002",
  headers: {
    Accept: "application/json",
  },
});

function getApiErrorMessage(error) {
  const detail = error.response?.data?.detail;
  if (typeof detail === "string") {
    return detail;
  }
  if (Array.isArray(detail)) {
    return detail
      .map((item) => {
        const field = Array.isArray(item.loc) ? item.loc.slice(1).join(".") : "";
        return field ? `${field}: ${item.msg}` : item.msg;
      })
      .join("; ");
  }
  if (typeof error.response?.data?.message === "string") {
    return error.response.data.message;
  }
  if (!error.response) {
    if (!error.request && error.message) {
      return error.message;
    }
    return "Could not connect to the API. Check that the server is running.";
  }
  return `The request failed with status ${error.response.status}.`;
}

export { apiClient, getApiErrorMessage };
