import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import ErrorMessage from "../components/ErrorMessage.jsx";
import LoadingMessage from "../components/LoadingMessage.jsx";
import useAxios from "../hooks/useAxios.js";

function formatDate(value) {
  return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatCurrency(value) {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
  }).format(value);
}

function OrderDetailPage() {
  const { orderId } = useParams();
  const {
    data: order,
    loading: orderLoading,
    error: orderError,
    get: getOrder,
  } = useAxios("orders");
  const {
    data: items,
    loading: itemsLoading,
    error: itemsError,
    get: getItems,
  } = useAxios("orders");

  useEffect(() => {
    getOrder(orderId).catch(() => {});
    getItems(`${orderId}/items`).catch(() => {});
  }, [orderId, getOrder, getItems]);

  const loading = orderLoading || itemsLoading;
  const error = orderError || itemsError;

  return (
    <section className="page-wrap resource-page detail-page">
      <Link className="back-link" to="/orders">
        <span aria-hidden="true">←</span> All orders
      </Link>

      {loading && <LoadingMessage message="Loading order details…" />}
      {!loading && error && <ErrorMessage message={error} />}
      {!loading && !error && order && (
        <>
          <div className="detail-heading">
            <div>
              <p className="eyebrow">ORDER DETAILS</p>
              <h1>Order #{order.order_id}</h1>
              <p className="section-description">
                Placed {formatDate(order.order_date)}
              </p>
            </div>
            <span className="status-pill status-pill-large">{order.status}</span>
          </div>

          <div className="detail-summary">
            <div>
              <span className="meta-label">CUSTOMER</span>
              <strong>Customer #{order.customer_id}</strong>
            </div>
            <div>
              <span className="meta-label">ORDER DATE</span>
              <strong>{formatDate(order.order_date)}</strong>
            </div>
          </div>

          <div className="items-heading">
            <div>
              <p className="eyebrow">WHAT’S INSIDE</p>
              <h2>Items in this order</h2>
            </div>
            <span className="item-count">
              {Array.isArray(items) ? items.length : 0}{" "}
              {Array.isArray(items) && items.length === 1 ? "item" : "items"}
            </span>
          </div>

          {Array.isArray(items) && items.length > 0 ? (
            <div className="items-list">
              {items.map((item) => (
                <article className="item-row" key={item.order_item_id}>
                  <div className="item-icon" aria-hidden="true">
                    ✦
                  </div>
                  <div className="item-description">
                    <strong>Product #{item.product_id}</strong>
                    <span>Quantity: {item.quantity_ordered}</span>
                  </div>
                  <div className="item-price">
                    <strong>{formatCurrency(item.unit_price)}</strong>
                    <span>each</span>
                  </div>
                  <div className="item-total">
                    {formatCurrency(item.unit_price * item.quantity_ordered)}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-panel">
              This order does not have any items yet.
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default OrderDetailPage;
