import { Link } from "react-router-dom";
import useAuth from "../../hooks/useAuth.js";

function UnauthorizedPage() {
  const { user } = useAuth();

  return (
    <section className="page-wrap message-page">
      <p className="eyebrow">ACCESS RESTRICTED</p>
      <h1>You don’t have permission to view this page.</h1>
      <p className="section-description">
        {user?.username
          ? `Your account does not have the role required for this page. Signed in as ${user.username}.`
          : "Sign in with an account that has the required role."}
      </p>
      <Link className="button button-primary" to="/">
        Return home
      </Link>
    </section>
  );
}

export default UnauthorizedPage;
