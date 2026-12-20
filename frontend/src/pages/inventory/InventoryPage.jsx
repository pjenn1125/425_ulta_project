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

function InventoryPage() {
  const {
    data: inventoryData,
    loading: inventoryLoading,
    error: inventoryError,
    getAll: getInventory,
    update,
    remove,
  } = useAxios("inventory");
  const {
    data: productsData,
    loading: productsLoading,
    error: productsError,
    getAll: getProducts,
  } = useAxios("products");
  const [editingId, setEditingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [editValues, setEditValues] = useState({
    product_id: "",
    quantity_in_stock: "",
    warehouse_location: "",
  });

  const inventory = Array.isArray(inventoryData) ? inventoryData : [];
  const products = Array.isArray(productsData?.items)
    ? productsData.items
    : Array.isArray(productsData)
      ? productsData
      : [];

  useEffect(() => {
    getInventory().catch(() => {});
    getProducts().catch(() => {});
  }, [getInventory, getProducts]);

  function startEditing(item) {
    setDeletingId(null);
    setEditingId(item.inventory_id);
    setEditValues({
      product_id: String(item.product_id),
      quantity_in_stock: String(item.quantity_in_stock),
      warehouse_location: item.warehouse_location,
    });
  }

  async function saveEdit(event) {
    event.preventDefault();
    const inventoryId = editingId;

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
        inventory_id: inventoryId,
        product_id: Number(editValues.product_id),
        quantity_in_stock: Number(editValues.quantity_in_stock),
        warehouse_location: editValues.warehouse_location.trim(),
      });
      await getInventory();
      setEditingId(null);
    } catch {
      // The request hook exposes the API error in inventoryError.
    }
  }

  async function confirmDelete(inventoryId) {
    try {
      await remove(inventoryId);
      await getInventory();
      setDeletingId(null);
    } catch {
      // The request hook exposes the API error in inventoryError.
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
        <div className="inventory-heading-actions">
          <div className="record-count">
            <span className="count-number">{inventory.length}</span>
            <span>records</span>
          </div>
          <AdminOnly>
            <Link className="button button-primary inventory-add-button" to="/inventory/new">
              Add Inventory
            </Link>
          </AdminOnly>
        </div>
      </div>

      {inventoryError && <ErrorMessage message={inventoryError} />}
      {productsError && <ErrorMessage message={productsError} />}
      {loading && <LoadingMessage message="Loading inventory…" />}
      {!loading && !inventoryError && !productsError && inventory.length === 0 && (
        <div className="empty-panel">There are no inventory records to display yet.</div>
      )}
      {!loading && !inventoryError && !productsError && inventory.length > 0 && (
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Inventory ID</th>
                <th scope="col">Product</th>
                <th className="numeric-cell" scope="col">Quantity</th>
                <th scope="col">Warehouse Location</th>
                <AdminOnly>
                  <th scope="col">Actions</th>
                </AdminOnly>
              </tr>
            </thead>
            <tbody>
              {inventory.map((item) => {
                const product = products.find(
                  (entry) => entry.product_id === item.product_id,
                );

                return (
                  <Fragment key={item.inventory_id}>
                    <tr>
                      <td>{item.inventory_id}</td>
                      <td>
                        {product?.product_name || `Product #${item.product_id}`}
                        {product?.brand ? ` · ${product.brand}` : ""}
                      </td>
                      <td className="numeric-cell">{item.quantity_in_stock}</td>
                      <td>{item.warehouse_location}</td>
                      <AdminOnly>
                        <td className="inventory-actions">
                          <button
                            className="table-action"
                            onClick={() => startEditing(item)}
                            type="button"
                          >
                            Edit
                          </button>
                          <button
                            className="table-action table-action-danger"
                            onClick={() => {
                              setEditingId(null);
                              setDeletingId(item.inventory_id);
                            }}
                            type="button"
                          >
                            Delete
                          </button>
                        </td>
                      </AdminOnly>
                    </tr>
                    {editingId === item.inventory_id && (
                      <tr>
                        <td colSpan="5">
                          <form className="inventory-edit-form" onSubmit={saveEdit}>
                            <label>
                              Product
                              <select
                                onChange={(event) =>
                                  setEditValues({
                                    ...editValues,
                                    product_id: event.target.value,
                                  })
                                }
                                required
                                value={editValues.product_id}
                              >
                                <option value="">Select a product</option>
                                {products.map((entry) => (
                                  <option key={entry.product_id} value={entry.product_id}>
                                    {entry.product_name} — {entry.brand}
                                  </option>
                                ))}
                              </select>
                            </label>
                            <label>
                              Quantity in stock
                              <input
                                min="0"
                                onChange={(event) =>
                                  setEditValues({
                                    ...editValues,
                                    quantity_in_stock: event.target.value,
                                  })
                                }
                                required
                                type="number"
                                value={editValues.quantity_in_stock}
                              />
                            </label>
                            <label>
                              Warehouse location
                              <input
                                minLength="2"
                                onChange={(event) =>
                                  setEditValues({
                                    ...editValues,
                                    warehouse_location: event.target.value,
                                  })
                                }
                                required
                                value={editValues.warehouse_location}
                              />
                            </label>
                            <div className="inventory-actions">
                              <button className="table-action" type="submit">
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
                    {deletingId === item.inventory_id && (
                      <tr>
                        <td colSpan="5">
                          <div className="inventory-delete-confirmation" role="alert">
                            <span>
                              Delete inventory record #{item.inventory_id}?
                            </span>
                            <div className="inventory-actions">
                              <button
                                className="table-action table-action-danger"
                                onClick={() => confirmDelete(item.inventory_id)}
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
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default InventoryPage;
