import { TriangleAlert } from 'lucide-react'

function ErrorPanel({
  title = 'Something went wrong',
  error,
  onRetry,
  retryLabel = 'Try again',
}) {
  const message =
    error?.message ??
    (typeof error === 'string' ? error : 'The store could not load that information.')

  return (
    <div className="card error-panel" role="alert">
      <span className="error-panel__icon" aria-hidden="true">
        <TriangleAlert size={26} strokeWidth={2} />
      </span>
      <div className="error-panel__body">
        <h2>{title}</h2>
        <p>{message}</p>
        {onRetry && (
          <button type="button" className="btn btn--secondary" onClick={onRetry}>
            {retryLabel}
          </button>
        )}
      </div>
    </div>
  )
}

export default ErrorPanel
