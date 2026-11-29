import { useCallback, useState } from "react";
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8000",
  headers: {
    Accept: "application/json",
  },
});

function getErrorMessage(error) {
  const detail = error.response?.data?.detail;
  if (typeof detail === "string") {
    return detail;
  }
  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg).filter(Boolean).join(" ");
  }
  return error.message || "An unexpected error occurred.";
}

function useAxios(resourcePath) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const path = resourcePath.replace(/^\/+|\/+$/g, "");

  const request = useCallback(
    async (url, params) => {
      setLoading(true);
      setError("");
      try {
        const response = await api.get(url, { params });
        setData(response.data);
        return response.data;
      } catch (requestError) {
        const message = getErrorMessage(requestError);
        setError(message);
        throw requestError;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const getAll = useCallback(
    (params = {}) => request(`/${path}/`, params),
    [path, request],
  );

  const get = useCallback(
    (id) => {
      const endpoint = String(id)
        .split("/")
        .map((segment) => encodeURIComponent(segment))
        .join("/");
      return request(`/${path}/${endpoint}`, undefined);
    },
    [path, request],
  );

  return { data, loading, error, getAll, get };
}

export default useAxios;
