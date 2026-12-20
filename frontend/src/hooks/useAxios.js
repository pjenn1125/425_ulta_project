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
    async (method, url, params, body) => {
      setLoading(true);
      setError("");
      try {
        const response = await apiClient.request({
          method,
          url,
          params,
          data: body,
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
    (params = {}) => request("get", `/${path}/`, params),
    [path, request],
  );

  const get = useCallback(
    (id) => {
      const endpoint = String(id)
        .split("/")
        .map((segment) => encodeURIComponent(segment))
        .join("/");
      return request("get", `/${path}/${endpoint}`);
    },
    [path, request],
  );
  const create = useCallback(
  (body) => request("post", `/${path}/`, {}, body),
  [path, request],
);


const update = useCallback(
  (body) => {
    const recordId =
      body.inventory_id ||
      body.product_id ||
      body.customer_id ||
      body.order_id ||
      body.user_id ||
      body.id;

    if (!recordId) {
      throw new Error("A record ID is required to update this item.");
    }

    const endpoint = String(recordId)
      .split("/")
      .map((segment) => encodeURIComponent(segment))
      .join("/");

    return request("put", `/${path}/${endpoint}`, {}, body);
  },
  [path, request],
);

  const remove = useCallback(
    (id) => {
      const endpoint = String(id)
        .split("/")
        .map((segment) => encodeURIComponent(segment))
        .join("/");

      return request("delete", `/${path}/${endpoint}`);
    },
    [path, request],
  );

  return { data, loading, error, getAll, get, create, update, remove };
}

export default useAxios;
