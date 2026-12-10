import { useEffect, useState } from 'react';
import { api, errorText } from '../../api/client';
import { Alert, Pagination } from '../../components/Common.jsx';
import { money, cap } from '../../utils';

const EMPTY = { name: '', brand: '', model: '', type: 'car', year: new Date().getFullYear(), seats: 5, transmission: 'manual', fuel: 'petrol', pricePerDay: '', licensePlate: '', imageUrl: '', description: '', isActive: true };

function VehicleForm({ initial, onSaved, onCancel }) {
  const [f, setF] = useState({ ...EMPTY, ...initial, imageUrl: initial?.imageUrl || '', description: initial?.description || '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const on = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setError(''); setBusy(true);
    const body = { ...f, year: Number(f.year), seats: Number(f.seats), pricePerDay: Number(f.pricePerDay) };
    ['id', 'createdAt', 'updatedAt'].forEach((k) => delete body[k]);
    if (!body.imageUrl) delete body.imageUrl;
    if (!body.description) delete body.description;
    try {
      if (initial?.id) await api.put(`/vehicles/${initial.id}`, body); else await api.post('/vehicles', body);
      onSaved();
    } catch (err) { setError(errorText(err)); } finally { setBusy(false); }
  };

  return (
    <div className="modal-back" onClick={onCancel}>
      <form className="card modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <h2>{initial?.id ? 'Edit vehicle' : 'Add vehicle'}</h2>
        <div className="form-grid">
          <label>Name<input value={f.name} onChange={on('name')} required /></label>
          <label>Brand<input value={f.brand} onChange={on('brand')} required /></label>
          <label>Model<input value={f.model} onChange={on('model')} required /></label>
          <label>License plate<input value={f.licensePlate} onChange={on('licensePlate')} required /></label>
          <label>Type<select value={f.type} onChange={on('type')}>{['car', 'suv', 'bike', 'van', 'truck'].map((t) => <option key={t}>{t}</option>)}</select></label>
          <label>Year<input type="number" value={f.year} onChange={on('year')} required /></label>
          <label>Seats<input type="number" min="1" value={f.seats} onChange={on('seats')} required /></label>
          <label>Price / day (₹)<input type="number" min="1" value={f.pricePerDay} onChange={on('pricePerDay')} required /></label>
          <label>Transmission<select value={f.transmission} onChange={on('transmission')}><option>manual</option><option>automatic</option></select></label>
          <label>Fuel<select value={f.fuel} onChange={on('fuel')}>{['petrol', 'diesel', 'electric', 'hybrid'].map((t) => <option key={t}>{t}</option>)}</select></label>
          <label className="span2">Image URL (optional)<input type="url" value={f.imageUrl} onChange={on('imageUrl')} placeholder="https://…" /></label>
          <label className="span2">Description (optional)<textarea rows="2" value={f.description} onChange={on('description')} /></label>
          <label className="check span2"><input type="checkbox" checked={f.isActive} onChange={on('isActive')} /> Active (visible to customers)</label>
        </div>
        <Alert>{error}</Alert>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save vehicle'}</button>
        </div>
      </form>
    </div>
  );
}

export default function AdminVehicles() {
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const load = () => api.get('/vehicles', { page, limit: 10, includeInactive: 'true', sortBy: 'createdAt', order: 'asc' })
    .then((r) => { setRows(r.data); setMeta(r.meta); }).catch((e) => setError(errorText(e)));
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [page]);

  const remove = async (v) => {
    if (!confirm(`Delete ${v.name}? This cannot be undone.`)) return;
    setError(''); setMsg('');
    try { await api.del(`/vehicles/${v.id}`); setMsg(`${v.name} deleted`); load(); } catch (e) { setError(errorText(e)); }
  };

  return (
    <>
      <div className="page-head"><h1>Manage vehicles</h1><button className="btn btn-primary" onClick={() => setEditing({})}>+ Add vehicle</button></div>
      <Alert>{error}</Alert><Alert kind="success">{msg}</Alert>
      <div className="card table-wrap">
        <table>
          <thead><tr><th>Vehicle</th><th>Type</th><th>Plate</th><th>Price/day</th><th>Status</th><th /></tr></thead>
          <tbody>
            {rows.map((v) => (
              <tr key={v.id}>
                <td><b>{v.name}</b><div className="muted small">{v.brand} {v.model} · {v.year}</div></td>
                <td>{cap(v.type)}</td><td>{v.licensePlate}</td><td>{money(v.pricePerDay)}</td>
                <td><span className={`badge ${v.isActive ? 'badge-confirmed' : 'badge-cancelled'}`}>{v.isActive ? 'Active' : 'Hidden'}</span></td>
                <td className="actions"><button className="btn btn-ghost" onClick={() => setEditing(v)}>Edit</button><button className="btn btn-danger" onClick={() => remove(v)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination meta={meta} onPage={setPage} />
      {editing && <VehicleForm initial={editing} onCancel={() => setEditing(null)} onSaved={() => { setEditing(null); setMsg('Vehicle saved'); load(); }} />}
    </>
  );
}
