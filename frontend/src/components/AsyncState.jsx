const AsyncState = ({
  isLoading,
  error,
  isEmpty,
  emptyMessage,
  onRetry,
  children,
}) => {
  if (isLoading) {
    return (
      <div className="async-state" role="status">
        <span className="loading-spinner" aria-hidden="true" />
        <span>Loading items...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="async-state async-error" role="alert">
        <p>{error}</p>
        {onRetry && (
          <button className="text-button" type="button" onClick={onRetry}>
            Try again
          </button>
        )}
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className="async-state async-empty">
        <span className="placeholder-icon" aria-hidden="true">
          ✦
        </span>
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return children;
};

export default AsyncState;
