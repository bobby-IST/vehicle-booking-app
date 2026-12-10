import { useEffect, useState } from 'react';
import { api, errorText } from '../../api/client';
import { Alert, StatusBadge, Pagination } from '../../components/Common.jsx';
import { money, fmtDate } from '../../utils';

const NEXT = { pending: ['confirmed', 'cancelled'], confirmed: ['completed', 'cancelled'], completed: [], cancelled: [] };
const LABEL = { confirmed: 'Confirm', completed: 'Complete', cancelled: 'Cancel' };

export default function AdminBookings() {
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const load = () => api.get('/bookings', { page, limit: 10, status })
    .then((r) => { setRows(r.data); setMeta(r.meta); }).catch((e) => setError(errorText(e)));
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [page, status]);

  const change = async (id, s) => {
    setError('');
    try { await api.patch(`/bookings/${id}/status`, { status: s }); load(); } catch (e) { setError(errorText(e)); }
  };

  return (
    <>
      <div className="page-head">
        <h1>All bookings</h1>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">All statuses</option>
          {['pending', 'confirmed', 'completed', 'cancelled'].map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <Alert>{error}</Alert>
      <div className="card table-wrap">
        <table>
          <thead><tr><th>Customer</th><th>Vehicle</th><th>Dates</th><th>Total</th><th>Status</th><th /></tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan="6" className="muted center">No bookings found.</td></tr>}
            {rows.map((b) => (
              <tr key={b.id}>
                <td><b>{b.user?.name}</b><div className="muted small">{b.user?.email}</div></td>
                <td>{b.vehicle?.name}</td>
                <td>{fmtDate(b.startDate)} → {fmtDate(b.endDate)}<div className="muted small">{b.days} day(s)</div></td>
                <td>{money(b.totalPrice)}</td>
                <td><StatusBadge status={b.status} /></td>
                <td className="actions">
                  {NEXT[b.status].map((s) => (
                    <button key={s} className={`btn ${s === 'cancelled' ? 'btn-danger' : 'btn-primary'}`} onClick={() => change(b.id, s)}>{LABEL[s]}</button>
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination meta={meta} onPage={setPage} />
    </>
  );
}
