import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiClient, getApiErrorMessage } from "../config/api.js";
import useAuth from "./useAuth.js";

function useAxios(resourcePath) {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const path = resourcePath.replace(/^\/+|\/+$/g, "");

  const request = useCallback(
    async (url, params) => {
      setLoading(true);
      setError("");
      try {
        const response = await apiClient.get(url, {
          params,
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        setData(response.data);
        return response.data;
      } catch (requestError) {
        setError(getApiErrorMessage(requestError));
        if (requestError.response?.status === 401 && token) {
          logout();
          navigate("/login", { replace: true });
        }
        throw requestError;
      } finally {
        setLoading(false);
      }
    },
    [token, logout, navigate],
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
