import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ErrorMessage from "../../components/ErrorMessage.jsx";
import LoadingMessage from "../../components/LoadingMessage.jsx";
import useAxios from "../../hooks/useAxios.js";

function AddInventoryPage() {
  const navigate = useNavigate();

  const {
    create,
    loading: inventoryLoading,
    error: inventoryError,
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
  const [formError, setFormError] = useState("");
  const [validationErrors, setValidationErrors] = useState({});

  const products = Array.isArray(productsData)
    ? productsData
    : Array.isArray(productsData?.items)
      ? productsData.items
      : [];

  useEffect(() => {
    getProducts().catch(() => {});
  }, [getProducts]);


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


  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");
    setValidationErrors({});

    try {
      await create({
        product_id: Number(productId),
        quantity_in_stock: Number(quantity),
        warehouse_location: location.trim(),
      });

      navigate("/inventory");
    } catch (requestError) {
      const detail = requestError.response?.data?.detail;

      if (Array.isArray(detail)) {
        handleValidationError(detail);
      } else if (typeof detail === "string") {
        setFormError(detail);
      } else {
        setFormError("Unable to add inventory. Please try again.");
      }
    }
  }

  const loading = inventoryLoading || productsLoading;
  const error = productsError || inventoryError;

  return (
    <section className="page-wrap resource-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">INVENTORY MANAGEMENT</p>
          <h1>Add Inventory</h1>
          <p className="section-description">
            Add a new product inventory record.
          </p>
        </div>
      </div>

      <div className="inventory-form">
        <h2>New Inventory Record</h2>

        {loading && <LoadingMessage message="Loading products..." />}

        {!loading && error && <ErrorMessage message={error} />}

        {!loading && !error && (
          <form onSubmit={handleSubmit}>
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

            {validationErrors.product_id && (
              <p>{validationErrors.product_id}</p>
            )}

            <label htmlFor="quantity">Quantity in Stock</label>
            <input
              id="quantity"
              type="number"
              min="0"
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
              required
            />

            {validationErrors.quantity_in_stock && (
              <p>{validationErrors.quantity_in_stock}</p>
            )}

            <label htmlFor="location">Warehouse Location</label>
            <input
              id="location"
              type="text"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              required
            />

            {validationErrors.warehouse_location && (
              <p>{validationErrors.warehouse_location}</p>
            )}

            {formError && <ErrorMessage message={formError} />}

            <button type="submit" disabled={inventoryLoading}>
              Add Inventory
            </button>

            <button
              type="button"
              onClick={() => navigate("/inventory")}
            >
              Cancel
            </button>
          </form>
        )}
      </div>
    </section>
  );
}

export default AddInventoryPage;
