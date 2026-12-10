import { cap } from '../utils';

export const StatusBadge = ({ status }) => <span className={`badge badge-${status}`}>{cap(status)}</span>;

export const Alert = ({ kind = 'error', children }) => (children ? <div className={`alert alert-${kind}`}>{children}</div> : null);

export function Pagination({ meta, onPage }) {
  if (!meta || meta.totalPages <= 1) return null;
  return (
    <div className="pagination">
      <button className="btn btn-ghost" disabled={meta.page <= 1} onClick={() => onPage(meta.page - 1)}>← Prev</button>
      <span>Page {meta.page} of {meta.totalPages}</span>
      <button className="btn btn-ghost" disabled={meta.page >= meta.totalPages} onClick={() => onPage(meta.page + 1)}>Next →</button>
    </div>
  );
}

export function VehiclePanel({ vehicle, large = false }) {
  const hue = (vehicle.brand.charCodeAt(0) * 17 + vehicle.type.length * 40) % 360;
  return (
    <div className={`vehicle-panel ${large ? 'large' : ''}`} style={{ '--h': hue }}>
      {vehicle.imageUrl ? <img src={vehicle.imageUrl} alt={vehicle.name} /> : <span className="panel-letter">{vehicle.brand[0]}</span>}
      <span className="panel-type">{cap(vehicle.type)}</span>
    </div>
  );
}
