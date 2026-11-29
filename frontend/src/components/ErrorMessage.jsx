function ErrorMessage({ message }) {
  return (
    <div className="status-panel error-panel" role="alert">
      <span className="status-icon" aria-hidden="true">
        !
      </span>
      <div>
        <strong>We couldn’t load this information.</strong>
        <p>{message}</p>
        <span className="error-hint">
          Check that the API server is running, then try again.
        </span>
      </div>
    </div>
  );
}

export default ErrorMessage;
