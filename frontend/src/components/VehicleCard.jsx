import { Link } from 'react-router-dom';
import { money, cap } from '../utils';
import { VehiclePanel } from './Common.jsx';

export default function VehicleCard({ vehicle, search }) {
  return (
    <Link to={`/vehicles/${vehicle.id}${search || ''}`} className="card vehicle-card">
      <VehiclePanel vehicle={vehicle} />
      <div className="card-body">
        <h3>{vehicle.name}</h3>
        <p className="muted">{vehicle.brand} · {vehicle.year}</p>
        <div className="chips">
          <span>{vehicle.seats} seats</span><span>{cap(vehicle.transmission)}</span><span>{cap(vehicle.fuel)}</span>
        </div>
        <div className="price"><strong>{money(vehicle.pricePerDay)}</strong><span className="muted"> / day</span></div>
      </div>
    </Link>
  );
}
