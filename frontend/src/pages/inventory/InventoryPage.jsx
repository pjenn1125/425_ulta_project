
import { useEffect, useState } from "react";
import ErrorMessage from "../../components/ErrorMessage.jsx";
import LoadingMessage from "../../components/LoadingMessage.jsx";
import useAxios from "../../hooks/useAxios.js";
import useAuth from "../../hooks/useAuth.js";

const {
  data: inventoryData,
  loading: inventoryLoading,
  error: inventoryError,
  getAll: getInventory,
  create,
} = useAxios("inventory");

  const {
    data: productsData,
    loading: productsLoading,
    error: productsError,
    getAll: getProducts,
  } = useAxios("products");

  const { user } = useAuth();
  const isAdmin = user?.role_id === 1;

  const [showForm, setShowForm] = useState(false);
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [location, setLocation] = useState("");
  const [formError, setFormError] = useState("");

  const inventory = Array.isArray(inventoryData) ? inventoryData : [];

  const products = Array.isArray(productsData)
    ? productsData
    : Array.isArray(productsData?.items)
      ? productsData.items
      : [];

  useEffect(() => {
    getInventory().catch(() => {});
    getProducts().catch(() => {});
  }, [getInventory, getProducts]);

  async function handleCreate(event) {
    event.preventDefault();
    setFormError("");

    if (!productId || !quantity || !location.trim()) {
      setFormError("Please complete all fields.");
      return;
    }

    try {
      await create({
        product_id: Number(productId),
        quantity_in_stock: Number(quantity),
        warehouse_location: location.trim(),
      });

      await getInventory();
      setProductId("");
      setQuantity("");
      setLocation("");
      setShowForm(false);
    } catch (requestError) {
      const detail = requestError.response?.data?.detail;

      if (Array.isArray(detail)) {
        setFormError(detail.map((item) => item.msg).join(", "));
      } else if (typeof detail === "string") {
        setFormError(detail);
      } else {
        setFormError("Unable to add inventory. Please try again.");
      }
    }
  }

  const loading = inventoryLoading || productsLoading;
  const error = inventoryError || productsError;

  return (
    <section className="page-wrap resource-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">INVENTORY MANAGEMENT</p>
          <h1>Inventory</h1>
          <p className="section-description">
            View product quantities and warehouse locations.
          </p>
        </div>

        <div className="record-count">
          <span className="count-number">{inventory.length}</span>
          <span>records</span>
        </div>
      </div>

      {isAdmin && (
        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? "Cancel" : "Add Inventory"}
        </button>
      )}

      {showForm && isAdmin && (
        <form onSubmit={handleCreate} className="inventory-form">
          <h2>Add Inventory Record</h2>

          <label htmlFor="product">Product</label>
          <select
            id="product"
            value={productId}
            onChange={(event) => setProductId(event.target.value)}
            required
          >
            <option value="">Select a product</option>
            {products.map((product) => (
              <option
                key={product.product_id}
                value={product.product_id}
              >
                {product.product_name} - {product.brand}
              </option>
            ))}
          </select>

          <label htmlFor="quantity">Quantity in Stock</label>
          <input
            id="quantity"
            type="number"
            min="0"
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
            required
          />

          <label htmlFor="location">Warehouse Location</label>
          <input
            id="location"
            type="text"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            required
          />

          {formError && <ErrorMessage message={formError} />}

          <button type="submit" disabled={inventoryLoading}>
            Add Record
          </button>
        </form>
      )}

      {loading && <LoadingMessage message="Loading inventory…" />}

      {!loading && error && <ErrorMessage message={error} />}

      {!loading && !error && inventory.length === 0 && (
        <div className="empty-panel">
          There are no inventory records to display yet.
        </div>
      )}

      {!loading && !error && inventory.length > 0 && (
        <div className="orders-grid">
          {inventory.map((item) => {
            const product = products.find(
              (product) => product.product_id === item.product_id
            );

            return (
              <div className="order-card" key={item.inventory_id}>
                <div className="order-card-top">
                  <span className="order-number">
                    {product?.product_name || `Product #${item.product_id}`}
                  </span>
                </div>

                <div className="order-card-meta">
                  <span className="meta-label">BRAND</span>
                  <span>{product?.brand || "Not available"}</span>
                </div>

                <div className="order-card-meta">
                  <span className="meta-label">QUANTITY IN STOCK</span>
                  <span>{item.quantity_in_stock}</span>
                </div>

                <div className="order-card-footer">
                  <span>{item.warehouse_location}</span>
                  <span>Inventory #{item.inventory_id}</span>
                </div>
              </div>
            );
           })}
        </div>
      )}
    </section>
  );
}

export default InventoryPage;
