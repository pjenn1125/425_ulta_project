import { Link } from "react-router-dom";

function HomePage() {
  return (
    <section className="home-page page-wrap">
      <div className="hero-copy">
        <p className="eyebrow">ULTA BEAUTY · OPERATIONS</p>
        <h1>
          A closer look at
          <br />
          <span>every order.</span>
        </h1>
        <p className="hero-description">
          Your order workspace brings customer purchases and product details
          together in one clear view.
        </p>
        <Link className="button button-primary" to="/orders">
          Explore orders <span aria-hidden="true">→</span>
        </Link>
      </div>
      <div className="hero-art" aria-label="Order overview illustration">
        <div className="hero-orbit orbit-outer" />
        <div className="hero-orbit orbit-inner" />
        <div className="hero-card">
          <div className="hero-card-top">
            <span className="mini-label">ORDER AT A GLANCE</span>
            <span className="sparkle" aria-hidden="true">
              ✳
            </span>
          </div>
          <div className="hero-order-number"># 0248</div>
          <div className="hero-rule" />
          <div className="hero-card-bottom">
            <span>Thoughtfully tracked</span>
            <span className="hero-status-dot" />
          </div>
        </div>
        <span className="hero-decoration decoration-one" aria-hidden="true">
          ✦
        </span>
        <span className="hero-decoration decoration-two" aria-hidden="true">
          ✧
        </span>
      </div>
      <div className="home-note">
        <span className="note-line" />
        <p>
          Built for the details that make a great customer experience.
        </p>
      </div>
    </section>
  );
}

export default HomePage;
