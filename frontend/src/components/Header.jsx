import { Link } from "react-router-dom";

function Header() {
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" to="/" aria-label="Ulta Beauty Order Studio home">
          <span className="brand-mark" aria-hidden="true">
            u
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
