import { Route } from "react-router-dom";
import LoginPage from "../pages/auth/LoginPage.jsx";
import LogoutPage from "../pages/auth/LogoutPage.jsx";
import RegisterPage from "../pages/auth/RegisterPage.jsx";

export const authRoutes = (
  <>
    <Route path="/login" element={<LoginPage />} />
    <Route path="/register" element={<RegisterPage />} />
    <Route path="/logout" element={<LogoutPage />} />
  </>
);

export default authRoutes;
