import { useEffect } from "react";
import { Link } from "react-router-dom";
import ErrorMessage from "../../components/ErrorMessage.jsx";
import LoadingMessage from "../../components/LoadingMessage.jsx";
import useAxios from "../../hooks/useAxios.js";

function OrdersPage() {
  const { data, loading, error, getAll } = useAxios("orders");
  const orders = data?.items ?? [];

  useEffect(() => {
    getAll().catch(() => {});
  }, [getAll]);

  return (
    <section className="page-wrap resource-page">
      <div className="page-heading">
        <p className="eyebrow">ULTA BEAUTY · OPERATIONS</p>
        <h1>Orders</h1>
        <p className="section-description">Review recent customer orders.</p>
      </div>
      {loading && <LoadingMessage message="Loading orders…" />}
      {error && <ErrorMessage message={error} />}
      {!loading && !error && orders.length === 0 && (
        <p className="empty-state">No orders are available.</p>
      )}
      {orders.length > 0 && (
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Order</th>
                <th scope="col">Customer</th>
                <th scope="col">Date</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.order_id}>
                  <td>
                    <Link to={`/orders/${order.order_id}`}>#{order.order_id}</Link>
                  </td>
                  <td>{order.customer_id}</td>
                  <td>{order.order_date}</td>
                  <td>{order.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default OrdersPage;
