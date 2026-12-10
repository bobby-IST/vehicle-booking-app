import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api, errorText } from '../api/client';
import { Alert, StatusBadge, Pagination } from '../components/Common.jsx';
import { money, fmtDate } from '../utils';

export default function MyBookings() {
  const loc = useLocation();
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => api.get('/bookings/my', { page, limit: 8 })
    .then((r) => { setRows(r.data); setMeta(r.meta); }).catch((e) => setError(errorText(e))).finally(() => setLoading(false));
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [page]);

  const cancel = async (id) => {
    if (!confirm('Cancel this booking?')) return;
    setError('');
    try { await api.patch(`/bookings/${id}/cancel`); load(); } catch (e) { setError(errorText(e)); }
  };

  return (
    <>
      <h1>My bookings</h1>
      {loc.state?.justBooked && <Alert kind="success">Booking created! It’s pending until an admin confirms it.</Alert>}
      <Alert>{error}</Alert>
      {loading ? <p className="muted">Loading…</p> : rows.length === 0 ? (
        <div className="empty card">No bookings yet. <Link to="/">Browse vehicles</Link></div>
      ) : (
        <div className="list">
          {rows.map((b) => (
            <div className="card booking-row" key={b.id}>
              <div>
                <h3><Link to={`/vehicles/${b.vehicleId}`}>{b.vehicle?.name || 'Vehicle'}</Link></h3>
                <p className="muted">{fmtDate(b.startDate)} → {fmtDate(b.endDate)} · {b.days} day{b.days > 1 ? 's' : ''}</p>
                {b.notes && <p className="muted small">“{b.notes}”</p>}
              </div>
              <div className="booking-side">
                <StatusBadge status={b.status} />
                <strong>{money(b.totalPrice)}</strong>
                {['pending', 'confirmed'].includes(b.status) && <button className="btn btn-danger" onClick={() => cancel(b.id)}>Cancel</button>}
              </div>
            </div>
          ))}
        </div>
      )}
      <Pagination meta={meta} onPage={setPage} />
    </>
  );
}
