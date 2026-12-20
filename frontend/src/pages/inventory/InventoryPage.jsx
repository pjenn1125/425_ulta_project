import { Fragment, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ErrorMessage from "../../components/ErrorMessage.jsx";
import LoadingMessage from "../../components/LoadingMessage.jsx";
import useAxios from "../../hooks/useAxios.js";
import useAuth from "../../hooks/useAuth.js";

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
  const { user } = useAuth();
  const isAdmin = user?.role_id === 1;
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
  const loading = inventoryLoading || productsLoading;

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

  async function handleUpdate(event) {
    event.preventDefault();
    if (editingId === null) {
      return;
    }

    try {
      await update({
        inventory_id: editingId,
        product_id: Number(editValues.product_id),
        quantity_in_stock: Number(editValues.quantity_in_stock),
        warehouse_location: editValues.warehouse_location.trim(),
      });
      await getInventory();
      setEditingId(null);
    } catch {
      // useAxios exposes the API error in inventoryError.
    }
  }

  async function handleDelete(inventoryId) {
    try {
      await remove(inventoryId);
      await getInventory();
      setDeletingId(null);
    } catch {
      // useAxios exposes the API error in inventoryError.
    }
  }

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
          {isAdmin && (
            <Link
              className="button button-primary inventory-add-button"
              to="/inventory/new"
            >
              Add Inventory
            </Link>
          )}
        </div>
      </div>

      {inventoryError && <ErrorMessage message={inventoryError} />}
      {productsError && <ErrorMessage message={productsError} />}
      {loading && <LoadingMessage message="Loading inventory…" />}
      {!loading && !inventoryError && inventory.length === 0 && (
        <div className="empty-panel">
          There are no inventory records to display yet.
        </div>
      )}
      {!loading && !inventoryError && inventory.length > 0 && (
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Inventory ID</th>
                <th scope="col">Product</th>
                <th className="numeric-cell" scope="col">Quantity</th>
                <th scope="col">Warehouse Location</th>
                {isAdmin && <th scope="col">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {inventory.map((item) => {
                const product = products.find(
                  (entry) => entry.product_id === item.product_id,
                );
                const productName =
                  item.product_name ||
                  product?.product_name ||
                  `Product #${item.product_id}`;
                const productBrand = item.brand || product?.brand;
                const hasCurrentProduct = products.some(
                  (entry) => entry.product_id === item.product_id,
                );

                return (
                  <Fragment key={item.inventory_id}>
                    <tr>
                      <td>{item.inventory_id}</td>
                      <td>
                        {productName}
                        {productBrand ? ` · ${productBrand}` : ""}
                      </td>
                      <td className="numeric-cell">{item.quantity_in_stock}</td>
                      <td>{item.warehouse_location}</td>
                      {isAdmin && (
                        <td className="inventory-actions">
                          <button
                            className="table-action"
                            disabled={inventoryLoading}
                            onClick={() => startEditing(item)}
                            type="button"
                          >
                            Edit
                          </button>
                          <button
                            className="table-action table-action-danger"
                            disabled={inventoryLoading}
                            onClick={() => {
                              setEditingId(null);
                              setDeletingId(item.inventory_id);
                            }}
                            type="button"
                          >
                            Delete
                          </button>
                        </td>
                      )}
                    </tr>
                    {isAdmin && editingId === item.inventory_id && (
                      <tr>
                        <td colSpan={5}>
                          <form
                            className="inventory-edit-form"
                            onSubmit={handleUpdate}
                          >
                            <label>
                              Product
                              <select
                                onChange={(event) =>
                                  setEditValues((current) => ({
                                    ...current,
                                    product_id: event.target.value,
                                  }))
                                }
                                required
                                value={editValues.product_id}
                              >
                                {!hasCurrentProduct && (
                                  <option value={item.product_id}>
                                    {productName}
                                  </option>
                                )}
                                {products.map((entry) => (
                                  <option
                                    key={entry.product_id}
                                    value={entry.product_id}
                                  >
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
                                  setEditValues((current) => ({
                                    ...current,
                                    quantity_in_stock: event.target.value,
                                  }))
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
                                  setEditValues((current) => ({
                                    ...current,
                                    warehouse_location: event.target.value,
                                  }))
                                }
                                required
                                value={editValues.warehouse_location}
                              />
                            </label>
                            <div className="inventory-actions">
                              <button
                                className="table-action"
                                disabled={inventoryLoading}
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
                    {isAdmin && deletingId === item.inventory_id && (
                      <tr>
                        <td colSpan={5}>
                          <div className="inventory-delete-confirmation" role="alert">
                            <span>
                              Delete inventory record #{item.inventory_id}?
                            </span>
                            <div className="inventory-actions">
                              <button
                                className="table-action table-action-danger"
                                disabled={inventoryLoading}
                                onClick={() => handleDelete(item.inventory_id)}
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
