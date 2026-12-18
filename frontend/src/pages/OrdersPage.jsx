import { useEffect } from "react";
import { Link } from "react-router-dom";
import ErrorMessage from "../components/ErrorMessage.jsx";
import LoadingMessage from "../components/LoadingMessage.jsx";
import useAxios from "../hooks/useAxios.js";

function formatDate(value) {
  return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function OrdersPage() {
  const { data: orders, loading, error, getAll } = useAxios("orders");
  const ordersList = Array.isArray(orders) ? orders : [];

  useEffect(() => {
    getAll().catch(() => {});
  }, [getAll]);

  return (
    <section className="page-wrap resource-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">ORDER MANAGEMENT</p>
          <h1>Orders</h1>
          <p className="section-description">
            Browse customer orders and open one to see its product details.
          </p>
        </div>
        {Array.isArray(orders) && (
          <div className="record-count">
            <span className="count-number">{ordersList.length}</span>
            <span>{ordersList.length === 1 ? "order" : "orders"}</span>
          </div>
        )}
      </div>

      {loading && <LoadingMessage message="Loading orders…" />}
      {!loading && error && <ErrorMessage message={error} />}
      {!loading && !error && ordersList.length === 0 && (
        <div className="empty-panel">There are no orders to display yet.</div>
      )}
      {!loading && !error && ordersList.length > 0 && (
        <div className="orders-grid">
          {ordersList.map((order) => (
            <Link
              className="order-card"
              key={order.order_id}
              to={`/orders/${order.order_id}`}
            >
              <div className="order-card-top">
                <span className="order-number">
                  Order #{order.order_id}
                </span>
                <span className="card-arrow" aria-hidden="true">
                  ↗
                </span>
              </div>
              <div className="order-card-meta">
                <span className="meta-label">CUSTOMER</span>
                <span>#{order.customer_id}</span>
              </div>
              <div className="order-card-footer">
                <span>{formatDate(order.order_date)}</span>
                <span className="status-pill">{order.status}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

export default OrdersPage;
