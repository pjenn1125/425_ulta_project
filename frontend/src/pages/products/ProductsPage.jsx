import { useEffect, useState } from "react";
import ErrorMessage from "../../components/ErrorMessage.jsx";
import LoadingMessage from "../../components/LoadingMessage.jsx";
import useAxios from "../../hooks/useAxios.js";

function ProductsPage() {
  const { data, loading, error, getAll } = useAxios("products");
  const [query, setQuery] = useState("");
  const [logic, setLogic] = useState("or");
  const [submittedSearch, setSubmittedSearch] = useState({ q: "", logic: "or" });
  const products = data?.items ?? [];

  useEffect(() => {
    getAll(submittedSearch).catch(() => {});
  }, [getAll, submittedSearch]);

  function handleSubmit(event) {
    event.preventDefault();
    setSubmittedSearch({ q: query.trim(), logic });
  }

  return (
    <section className="page-wrap resource-page">
      <div className="page-heading">
        <p className="eyebrow">ULTA BEAUTY · CATALOG</p>
        <h1>Products</h1>
        <p className="section-description">
          Search the catalog by product name, brand, or category.
        </p>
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
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.product_id}>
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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default ProductsPage;
