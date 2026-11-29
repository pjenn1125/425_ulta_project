import { Link } from "react-router-dom";

function NotFoundPage() {
  return (
    <section className="page-wrap not-found-page">
      <p className="eyebrow">PAGE NOT FOUND</p>
      <h1>Looks like this page took a detour.</h1>
      <p className="section-description">
        The address may be out of date, or the page may have moved.
      </p>
      <Link className="button button-primary" to="/">
        Back to home
      </Link>
    </section>
  );
}

export default NotFoundPage;
