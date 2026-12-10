import { useEffect, useState } from 'react';
import { useParams, useSearchParams, useNavigate, Link } from 'react-router-dom';
import { api, errorText } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Alert, VehiclePanel } from '../components/Common.jsx';
import { money, today, addDays, daysBetween, fmtDate, cap } from '../utils';

export default function VehicleDetail() {
  const { id } = useParams();
  const [sp] = useSearchParams();
  const { user } = useAuth();
  const nav = useNavigate();
  const [vehicle, setVehicle] = useState(null);
  const [booked, setBooked] = useState([]);
  const [start, setStart] = useState(sp.get('startDate') || addDays(today(), 1));
  const [end, setEnd] = useState(sp.get('endDate') || addDays(today(), 3));
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [avail, setAvail] = useState(null);

  useEffect(() => {
    api.get(`/vehicles/${id}`).then((r) => setVehicle(r.data)).catch((e) => setError(errorText(e)));
    api.get(`/vehicles/${id}/availability`).then((r) => setBooked(r.data.bookedRanges)).catch(() => {});
  }, [id]);

  const valid = start && end && end > start && start >= today();
  useEffect(() => {
    setAvail(null);
    if (!valid) return;
    api.get(`/vehicles/${id}/availability`, { startDate: start, endDate: end }).then((r) => setAvail(r.data.available)).catch(() => {});
  }, [id, start, end, valid]);

  if (error && !vehicle) return <Alert>{error}</Alert>;
  if (!vehicle) return <p className="muted">Loading…</p>;

  const days = valid ? daysBetween(start, end) : 0;
  const book = async (e) => {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      await api.post('/bookings', { vehicleId: id, startDate: start, endDate: end, ...(notes ? { notes } : {}) });
      nav('/my-bookings', { state: { justBooked: true } });
    } catch (err) { setError(errorText(err)); } finally { setBusy(false); }
  };

  return (
    <div className="detail">
      <Link to="/" className="back">← All vehicles</Link>
      <div className="detail-grid">
        <div>
          <VehiclePanel vehicle={vehicle} large />
          <h1>{vehicle.name}</h1>
          <p className="muted">{vehicle.brand} {vehicle.model} · {vehicle.year}</p>
          <div className="specs">
            <div><span>Type</span><b>{cap(vehicle.type)}</b></div>
            <div><span>Seats</span><b>{vehicle.seats}</b></div>
            <div><span>Transmission</span><b>{cap(vehicle.transmission)}</b></div>
            <div><span>Fuel</span><b>{cap(vehicle.fuel)}</b></div>
            <div><span>Plate</span><b>{vehicle.licensePlate}</b></div>
          </div>
          {vehicle.description && <p>{vehicle.description}</p>}
          <h3>Already booked</h3>
          {booked.length === 0 ? <p className="muted">No upcoming bookings — wide open.</p> : (
            <ul className="ranges">{booked.map((b, i) => <li key={i}>{fmtDate(b.startDate)} → {fmtDate(b.endDate)}</li>)}</ul>
          )}
        </div>

        <form className="card book-card" onSubmit={book}>
          <div className="price big"><strong>{money(vehicle.pricePerDay)}</strong><span className="muted"> / day</span></div>
          <label>Pick-up<input type="date" min={today()} value={start} onChange={(e) => setStart(e.target.value)} required /></label>
          <label>Return<input type="date" min={start} value={end} onChange={(e) => setEnd(e.target.value)} required /></label>
          <label>Notes (optional)<textarea rows="2" maxLength="500" value={notes} onChange={(e) => setNotes(e.target.value)} /></label>
          {valid && (
            <div className="summary">
              <span>{days} day{days > 1 ? 's' : ''} × {money(vehicle.pricePerDay)}</span>
              <b>{money(days * vehicle.pricePerDay)}</b>
            </div>
          )}
          {valid && avail === true && <Alert kind="success">Available for these dates</Alert>}
          {valid && avail === false && <Alert>Not available for these dates — try different ones.</Alert>}
          {!valid && <Alert kind="info">Return date must be after pick-up, and pick-up can’t be in the past.</Alert>}
          <Alert>{error}</Alert>
          {user ? (
            <button className="btn btn-primary btn-block" disabled={!valid || avail === false || busy}>{busy ? 'Booking…' : 'Book now'}</button>
          ) : (
            <Link to="/login" state={{ from: `/vehicles/${id}` }} className="btn btn-primary btn-block">Log in to book</Link>
          )}
        </form>
      </div>
    </div>
  );
}
