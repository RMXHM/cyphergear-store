import { statusLabel } from '../../utils/orderStatus'

function StatusBadge({ status }) {
  return (
    <span className={`status-badge status-badge--${String(status).toLowerCase()}`}>
      {statusLabel(status)}
    </span>
  )
}

export default StatusBadge
