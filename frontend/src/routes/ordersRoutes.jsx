import { Route } from "react-router-dom";
import OrderDetailPage from "../pages/OrderDetailPage.jsx";
import OrdersPage from "../pages/OrdersPage.jsx";

export const ordersRoute = (
  <Route path="orders">
    <Route index element={<OrdersPage />} />
    <Route path=":orderId" element={<OrderDetailPage />} />
  </Route>
);
