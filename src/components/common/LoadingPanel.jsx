import { LoaderCircle } from 'lucide-react'

function LoadingPanel({ title = 'Loading', message = 'Fetching the latest data…' }) {
  return (
    <div className="card loading-panel" role="status" aria-live="polite">
      <LoaderCircle className="loading-panel__spinner" size={28} strokeWidth={2} aria-hidden="true" />
      <div>
        <p className="loading-panel__title">{title}</p>
        <p className="loading-panel__text">{message}</p>
      </div>
    </div>
  )
}

export default LoadingPanel
