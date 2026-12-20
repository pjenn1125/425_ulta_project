import { useEffect, useState } from "react";
import ErrorMessage from "../../components/ErrorMessage.jsx";
import LoadingMessage from "../../components/LoadingMessage.jsx";
import useAxios from "../../hooks/useAxios.js";
import useAuth from "../../hooks/useAuth.js";
import { useNavigate } from "react-router-dom";

function InventoryPage() {
  const {
    data: inventoryData,
    loading: inventoryLoading,
    error: inventoryError,
    getAll: getInventory,
    update,
    remove,
  } = useAxios("inventory");

  const navigate = useNavigate();

  const {
    data: productsData,
    loading: productsLoading,
    error: productsError,
    getAll: getProducts,
  } = useAxios("products");

  const { user } = useAuth();
  const isAdmin = user?.role_id === 1;

  const [formError, setFormError] = useState("");
  const [validationErrors, setValidationErrors] = useState({});

  const [editingId, setEditingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const [editProductId, setEditProductId] = useState("");
  const [editQuantity, setEditQuantity] = useState("");
  const [editLocation, setEditLocation] = useState("");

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

  function handleValidationError(detail) {
    const errors = {};

    if (Array.isArray(detail)) {
      detail.forEach((item) => {
        const field = item.loc?.[item.loc.length - 1];

        if (field) {
          errors[field] = item.msg;
        }
      });
    }

    setValidationErrors(errors);
  }

  function startEditing(item) {
    setEditingId(item.inventory_id);
    setEditProductId(String(item.product_id));
    setEditQuantity(String(item.quantity_in_stock));
    setEditLocation(item.warehouse_location);
    setFormError("");
    setValidationErrors({});
  }

  async function handleUpdate(event) {
    event.preventDefault();
    setFormError("");
    setValidationErrors({});

    try {
      await update({
        inventory_id: editingId,
        product_id: Number(editProductId),
        quantity_in_stock: Number(editQuantity),
        warehouse_location: editLocation.trim(),
      });

      await getInventory();

      setEditingId(null);
      setEditProductId("");
      setEditQuantity("");
      setEditLocation("");
    } catch (requestError) {
      const detail = requestError.response?.data?.detail;

      if (Array.isArray(detail)) {
        handleValidationError(detail);
      } else if (typeof detail === "string") {
        setFormError(detail);
      } else {
        setFormError("Unable to update inventory.");
      }
    }
  }

  async function handleDelete(id) {
    setFormError("");

    try {
      await remove(id);
      await getInventory();
      setDeletingId(null);
    } catch (requestError) {
      const detail = requestError.response?.data?.detail;

      setFormError(
        typeof detail === "string"
          ? detail
          : "Unable to delete inventory."
      );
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
          onClick={() => navigate("/inventory/new")}
        >
          Add Inventory
        </button>
      )}

      {loading && <LoadingMessage message="Loading inventory..." />}

      {!loading && error && <ErrorMessage message={error} />}

      {!loading && !error && inventory.length === 0 && (
        <div className="empty-panel">
          There are no inventory records to display yet.
        </div>
      )}

      {!loading && !error && inventory.length > 0 && (
        <div className="orders-grid">
          {inventory.map((item) => {
            return (
              <div className="order-card" key={item.inventory_id}>
                <div className="order-card-top">
                  <span className="order-number">
                    {item.product_name}
                  </span>
                </div>

                <div className="order-card-meta">
                  <span className="meta-label">BRAND</span>
                  <span>{item.brand}</span>
                </div>

                <div className="order-card-meta">
                  <span className="meta-label">
                    QUANTITY IN STOCK
                  </span>
                  <span>{item.quantity_in_stock}</span>
                </div>

                <div className="order-card-footer">
                  <span>{item.warehouse_location}</span>
                  <span>Inventory #{item.inventory_id}</span>
                </div>

                {isAdmin && (
                  <div>
                    <button
                      type="button"
                      onClick={() => startEditing(item)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeletingId(item.inventory_id)}
                    >
                      Delete
                    </button>
                  </div>
                )}

                {deletingId === item.inventory_id && (
                  <div className="delete-confirmation">
                    <p>
                      Are you sure you want to delete this inventory record?
                    </p>

                    <button
                      type="button"
                      onClick={() => handleDelete(item.inventory_id)}
                    >
                      Yes, Delete
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeletingId(null)}
                    >
                      Cancel
                    </button>
                  </div>
                )}

                {editingId === item.inventory_id && isAdmin && (
                  <form
                    onSubmit={handleUpdate}
                    className="inventory-form"
                  >
                    <h3>Edit Inventory Record</h3>

                    <label>Product</label>
                    <select
                      value={editProductId}
                      onChange={(event) =>
                        setEditProductId(event.target.value)
                      }
                      required
                    >
                      {products.map((product) => (
                        <option
                          key={product.product_id}
                          value={product.product_id}
                        >
                          {product.product_name} - {product.brand}
                        </option>
                      ))}
                    </select>

                    {validationErrors.product_id && (
                      <p>{validationErrors.product_id}</p>
                    )}

                    <label>Quantity in Stock</label>
                    <input
                      type="number"
                      min="0"
                      value={editQuantity}
                      onChange={(event) =>
                        setEditQuantity(event.target.value)
                      }
                      required
                    />

                    {validationErrors.quantity_in_stock && (
                      <p>{validationErrors.quantity_in_stock}</p>
                    )}

                    <label>Warehouse Location</label>
                    <input
                      type="text"
                      value={editLocation}
                      onChange={(event) =>
                        setEditLocation(event.target.value)
                      }
                      required
                    />

                    {validationErrors.warehouse_location && (
                      <p>{validationErrors.warehouse_location}</p>
                    )}

                    {formError && (
                      <ErrorMessage message={formError} />
                    )}

                    <button type="submit">
                      Save Changes
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(null);
                        setFormError("");
                        setValidationErrors({});
                      }}
                    >
                      Cancel
                    </button>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default InventoryPage;
