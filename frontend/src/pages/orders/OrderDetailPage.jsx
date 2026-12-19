import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import ErrorMessage from "../../components/ErrorMessage.jsx";
import LoadingMessage from "../../components/LoadingMessage.jsx";
import useAxios from "../../hooks/useAxios.js";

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
  }, [getItems, getOrder, orderId]);

  return (
    <section className="page-wrap resource-page">
      <p className="eyebrow">ULTA BEAUTY · ORDER DETAIL</p>
      <h1>Order {orderId ? `#${orderId}` : ""}</h1>
      <Link className="text-link" to="/orders">← Back to orders</Link>
      {(orderLoading || itemsLoading) && (
        <LoadingMessage message="Loading order details…" />
      )}
      {orderError && <ErrorMessage message={orderError} />}
      {itemsError && <ErrorMessage message={itemsError} />}
      {order && (
        <dl className="detail-grid">
          <div><dt>Customer</dt><dd>{order.customer_id}</dd></div>
          <div><dt>Order date</dt><dd>{order.order_date}</dd></div>
          <div><dt>Status</dt><dd>{order.status}</dd></div>
        </dl>
      )}
      {Array.isArray(items) && (
        <>
          <h2>Items</h2>
          {items.length === 0 ? (
            <p className="empty-state">This order has no items.</p>
          ) : (
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">Product ID</th>
                    <th scope="col">Quantity</th>
                    <th className="numeric-cell" scope="col">Unit price</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.order_item_id}>
                      <td>{item.product_id}</td>
                      <td>{item.quantity_ordered}</td>
                      <td className="numeric-cell">
                        {Number(item.unit_price).toLocaleString(undefined, {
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
        </>
      )}
    </section>
  );
}

export default OrderDetailPage;
