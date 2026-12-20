import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ErrorMessage from "../../components/ErrorMessage.jsx";
import LoadingMessage from "../../components/LoadingMessage.jsx";
import useAxios from "../../hooks/useAxios.js";

function InventoryCreatePage() {
  const navigate = useNavigate();
  const {
    loading: inventoryLoading,
    error: inventoryError,
    create,
  } = useAxios("inventory");
  const {
    data: productsData,
    loading: productsLoading,
    error: productsError,
    getAll: getProducts,
  } = useAxios("products");
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [location, setLocation] = useState("");

  const products = Array.isArray(productsData?.items)
    ? productsData.items
    : Array.isArray(productsData)
      ? productsData
      : [];

  useEffect(() => {
    getProducts().catch(() => {});
  }, [getProducts]);

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      await create({
        product_id: Number(productId),
        quantity_in_stock: Number(quantity),
        warehouse_location: location.trim(),
      });
      navigate("/inventory");
    } catch {
      // The request hook exposes the API error in inventoryError.
    }
  }

  return (
    <section className="page-wrap resource-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">INVENTORY MANAGEMENT</p>
          <h1>Add Inventory</h1>
          <p className="section-description">
            Add a product quantity and warehouse location.
          </p>
        </div>
      </div>

      {productsLoading && <LoadingMessage message="Loading products…" />}
      {productsError && <ErrorMessage message={productsError} />}
      {inventoryError && <ErrorMessage message={inventoryError} />}

      {!productsLoading && !productsError && products.length === 0 && (
        <p className="empty-panel">
          Add a product before creating an inventory record.
        </p>
      )}

      {!productsLoading && !productsError && products.length > 0 && (
        <form className="inventory-create-form" onSubmit={handleSubmit}>
          <label htmlFor="inventory-product">Product</label>
          <select
            id="inventory-product"
            onChange={(event) => setProductId(event.target.value)}
            required
            value={productId}
          >
            <option value="">Select a product</option>
            {products.map((product) => (
              <option key={product.product_id} value={product.product_id}>
                {product.product_name} — {product.brand}
              </option>
            ))}
          </select>

          <label htmlFor="inventory-quantity">Quantity in stock</label>
          <input
            id="inventory-quantity"
            min="0"
            onChange={(event) => setQuantity(event.target.value)}
            required
            type="number"
            value={quantity}
          />

          <label htmlFor="inventory-location">Warehouse location</label>
          <input
            id="inventory-location"
            minLength="2"
            onChange={(event) => setLocation(event.target.value)}
            required
            value={location}
          />

          <div className="inventory-actions">
            <button
              className="button button-primary inventory-add-button"
              disabled={inventoryLoading}
              type="submit"
            >
              {inventoryLoading ? "Saving…" : "Save Inventory"}
            </button>
            <Link className="table-action" to="/inventory">
              Cancel
            </Link>
          </div>
        </form>
      )}
    </section>
  );
}

export default InventoryCreatePage;
