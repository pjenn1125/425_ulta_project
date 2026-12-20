import { Link } from "react-router-dom";
import AdminOnly from "./AdminOnly.jsx";
import useAuth from "../hooks/useAuth.js";

function Header() {
  const { isAuthenticated, user } = useAuth();

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" to="/" aria-label="Ulta Beauty Order Studio home">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M5.5 9h13l-1 10h-11l-1-10Z" />
              <path d="M9 9V6.5a3 3 0 0 1 6 0V9" />
              <path d="M9 13c1.7 1.1 4.3 1.1 6 0" />
            </svg>
          </span>
          <span className="brand-name">
            ULTA <span>BEAUTY</span>
          </span>
        </Link>

        <nav className="primary-nav" aria-label="Main navigation">
          <Link className="nav-link" to="/">
            Home
          </Link>
          <Link className="nav-link" to="/orders">
            Orders
          </Link>
          <Link className="nav-link" to="/products">
            Products
          </Link>
          {isAuthenticated && (
            <Link className="nav-link" to="/inventory">
              Inventory
            </Link>
          )}
          {isAuthenticated ? (
            <>
              <span className="nav-link">{user.username}</span>
              <AdminOnly>
                <Link className="nav-link" to="/admin">
                  Admin
                </Link>
              </AdminOnly>
              <Link className="nav-link" to="/logout">
                Logout
              </Link>
            </>
          ) : (
            <>
              <Link className="nav-link" to="/login">
                Login
              </Link>
              <Link className="nav-link" to="/register">
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Header;
