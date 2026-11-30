import { Link } from "react-router-dom";

function Header() {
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
        </nav>
      </div>
    </header>
  );
}

export default Header;
