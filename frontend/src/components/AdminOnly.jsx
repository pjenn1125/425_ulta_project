import useAuth from "../hooks/useAuth.js";

function AdminOnly({ children }) {
  const { user } = useAuth();
  return user?.role_id === 1 ? children : null;
}

export default AdminOnly;
