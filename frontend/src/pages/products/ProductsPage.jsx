import { Fragment, useEffect, useState } from "react";
import ErrorMessage from "../../components/ErrorMessage.jsx";
import LoadingMessage from "../../components/LoadingMessage.jsx";
import useAuth from "../../hooks/useAuth.js";
import useAxios from "../../hooks/useAxios.js";

function ProductsPage() {
  const {
    data,
    loading,
    error,
    getAll,
    create,
    update,
    remove,
  } = useAxios("products");
  const { user } = useAuth();
  const isAdmin = user?.role_id === 1;
  const [query, setQuery] = useState("");
  const [logic, setLogic] = useState("or");
  const [submittedSearch, setSubmittedSearch] = useState({ q: "", logic: "or" });
  const [showCreate, setShowCreate] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [createValues, setCreateValues] = useState({
    product_name: "",
    brand: "",
    category: "",
    price: "",
  });
  const [editValues, setEditValues] = useState({
    product_name: "",
    brand: "",
    category: "",
    price: "",
  });
  const products = data?.items ?? [];

  useEffect(() => {
    getAll(submittedSearch).catch(() => {});
  }, [getAll, submittedSearch]);

  function handleSubmit(event) {
    event.preventDefault();
    setSubmittedSearch({ q: query.trim(), logic });
  }

  function startEditing(product) {
    setDeletingId(null);
    setEditingId(product.product_id);
    setEditValues({
      product_name: product.product_name,
      brand: product.brand,
      category: product.category,
      price: String(product.price),
    });
  }

  async function handleCreate(event) {
    event.preventDefault();

    try {
      await create({
        product_name: createValues.product_name.trim(),
        brand: createValues.brand.trim(),
        category: createValues.category.trim(),
        price: Number(createValues.price),
      });
      await getAll(submittedSearch);
      setCreateValues({
        product_name: "",
        brand: "",
        category: "",
        price: "",
      });
      setShowCreate(false);
    } catch {
      // useAxios exposes the API error in error.
    }
  }

  async function handleUpdate(event) {
    event.preventDefault();
    if (editingId === null) {
      return;
    }

    try {
      await update({
        product_id: editingId,
        product_name: editValues.product_name.trim(),
        brand: editValues.brand.trim(),
        category: editValues.category.trim(),
        price: Number(editValues.price),
      });
      await getAll(submittedSearch);
      setEditingId(null);
    } catch {
      // useAxios exposes the API error in error.
    }
  }

  async function handleDelete(productId) {
    try {
      await remove(productId);
      await getAll(submittedSearch);
      setDeletingId(null);
    } catch {
      // useAxios exposes the API error in error.
    }
  }

  return (
    <section className="page-wrap resource-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">ULTA BEAUTY · CATALOG</p>
          <h1>Products</h1>
          <p className="section-description">
            Search the catalog by product name, brand, or category.
          </p>
        </div>
        {isAdmin && (
          <button
            className="button button-primary inventory-add-button"
            onClick={() => {
              setEditingId(null);
              setDeletingId(null);
              setShowCreate((current) => !current);
            }}
            type="button"
          >
            {showCreate ? "Cancel" : "Add Product"}
          </button>
        )}
      </div>

      <form className="search-form" onSubmit={handleSubmit}>
        <label className="search-label" htmlFor="product-search">
          Search products
        </label>
        <div className="search-controls">
          <input
            id="product-search"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Try a brand, category, or multiple keywords"
            type="search"
            value={query}
          />
          <label className="logic-select">
            Match
            <select
              onChange={(event) => setLogic(event.target.value)}
              value={logic}
            >
              <option value="or">any keyword</option>
              <option value="and">all keywords</option>
            </select>
          </label>
          <button className="button button-primary" disabled={loading} type="submit">
            Search
          </button>
        </div>
      </form>

      <div className="results-heading" aria-live="polite">
        <h2>{submittedSearch.q ? "Search results" : "All products"}</h2>
        {typeof data?.total === "number" && (
          <span>{data.total} product{data.total === 1 ? "" : "s"}</span>
        )}
      </div>
      {isAdmin && showCreate && (
        <form className="inventory-edit-form" onSubmit={handleCreate}>
          <label>
            Product name
            <input
              minLength="2"
              onChange={(event) =>
                setCreateValues((current) => ({
                  ...current,
                  product_name: event.target.value,
                }))
              }
              required
              value={createValues.product_name}
            />
          </label>
          <label>
            Brand
            <input
              minLength="2"
              onChange={(event) =>
                setCreateValues((current) => ({
                  ...current,
                  brand: event.target.value,
                }))
              }
              required
              value={createValues.brand}
            />
          </label>
          <label>
            Category
            <input
              minLength="2"
              onChange={(event) =>
                setCreateValues((current) => ({
                  ...current,
                  category: event.target.value,
                }))
              }
              required
              value={createValues.category}
            />
          </label>
          <label>
            Price
            <input
              min="0.01"
              max="10000"
              step="0.01"
              onChange={(event) =>
                setCreateValues((current) => ({
                  ...current,
                  price: event.target.value,
                }))
              }
              required
              type="number"
              value={createValues.price}
            />
          </label>
          <button
            className="table-action"
            disabled={loading}
            type="submit"
          >
            Save
          </button>
        </form>
      )}
      {loading && <LoadingMessage message="Loading products…" />}
      {error && <ErrorMessage message={error} />}
      {!loading && !error && products.length === 0 && (
        <p className="empty-state">No products match this search.</p>
      )}
      {products.length > 0 && (
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th className="numeric-cell" scope="col">Product ID</th>
                <th scope="col">Product</th>
                <th scope="col">Brand</th>
                <th scope="col">Category</th>
                <th className="numeric-cell" scope="col">Price</th>
                {isAdmin && <th scope="col">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <Fragment key={product.product_id}>
                  <tr>
                    <td className="numeric-cell">{product.product_id}</td>
                    <td>{product.product_name}</td>
                    <td>{product.brand}</td>
                    <td>{product.category}</td>
                    <td className="numeric-cell">
                      {Number(product.price).toLocaleString(undefined, {
                        style: "currency",
                        currency: "USD",
                      })}
                    </td>
                    {isAdmin && (
                      <td className="inventory-actions">
                        <button
                          className="table-action"
                          disabled={loading}
                          onClick={() => startEditing(product)}
                          type="button"
                        >
                          Edit
                        </button>
                        <button
                          className="table-action table-action-danger"
                          disabled={loading}
                          onClick={() => {
                            setEditingId(null);
                            setDeletingId(product.product_id);
                          }}
                          type="button"
                        >
                          Delete
                        </button>
                      </td>
                    )}
                  </tr>
                  {isAdmin && editingId === product.product_id && (
                    <tr>
                      <td colSpan={6}>
                        <form
                          className="inventory-edit-form"
                          onSubmit={handleUpdate}
                        >
                          <label>
                            Product name
                            <input
                              minLength="2"
                              onChange={(event) =>
                                setEditValues((current) => ({
                                  ...current,
                                  product_name: event.target.value,
                                }))
                              }
                              required
                              value={editValues.product_name}
                            />
                          </label>
                          <label>
                            Brand
                            <input
                              minLength="2"
                              onChange={(event) =>
                                setEditValues((current) => ({
                                  ...current,
                                  brand: event.target.value,
                                }))
                              }
                              required
                              value={editValues.brand}
                            />
                          </label>
                          <label>
                            Category
                            <input
                              minLength="2"
                              onChange={(event) =>
                                setEditValues((current) => ({
                                  ...current,
                                  category: event.target.value,
                                }))
                              }
                              required
                              value={editValues.category}
                            />
                          </label>
                          <label>
                            Price
                            <input
                              min="0.01"
                              max="10000"
                              step="0.01"
                              onChange={(event) =>
                                setEditValues((current) => ({
                                  ...current,
                                  price: event.target.value,
                                }))
                              }
                              required
                              type="number"
                              value={editValues.price}
                            />
                          </label>
                          <div className="inventory-actions">
                            <button
                              className="table-action"
                              disabled={loading}
                              type="submit"
                            >
                              Save
                            </button>
                            <button
                              className="table-action"
                              onClick={() => setEditingId(null)}
                              type="button"
                            >
                              Cancel
                            </button>
                          </div>
                        </form>
                      </td>
                    </tr>
                  )}
                  {isAdmin && deletingId === product.product_id && (
                    <tr>
                      <td colSpan={6}>
                        <div
                          className="inventory-delete-confirmation"
                          role="alert"
                        >
                          <span>
                            Delete product #{product.product_id}?
                          </span>
                          <div className="inventory-actions">
                            <button
                              className="table-action table-action-danger"
                              disabled={loading}
                              onClick={() => handleDelete(product.product_id)}
                              type="button"
                            >
                              Confirm delete
                            </button>
                            <button
                              className="table-action"
                              onClick={() => setDeletingId(null)}
                              type="button"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default ProductsPage;
