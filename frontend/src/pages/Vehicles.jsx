import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api, errorText } from '../api/client';
import VehicleCard from '../components/VehicleCard.jsx';
import { Alert, Pagination } from '../components/Common.jsx';
import { today } from '../utils';

const TYPES = ['', 'car', 'suv', 'bike', 'van', 'truck'];

export default function Vehicles() {
  const [sp, setSp] = useSearchParams();
  const f = {
    search: sp.get('search') || '', type: sp.get('type') || '', minPrice: sp.get('minPrice') || '', maxPrice: sp.get('maxPrice') || '',
    startDate: sp.get('startDate') || '', endDate: sp.get('endDate') || '', sortBy: sp.get('sortBy') || 'pricePerDay', order: sp.get('order') || 'asc',
    page: Number(sp.get('page') || 1),
  };
  const [list, setList] = useState([]);
  const [meta, setMeta] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const set = (patch) => {
    const next = { ...f, page: 1, ...patch };
    const p = {};
    Object.entries(next).forEach(([k, v]) => { if (v !== '' && v !== 1) p[k] = v; });
    setSp(p, { replace: true });
  };

  const key = sp.toString();
  useEffect(() => {
    setLoading(true); setError('');
    const params = { ...f, limit: 9 };
    if (!(f.startDate && f.endDate)) { delete params.startDate; delete params.endDate; }
    api.get('/vehicles', params)
      .then((r) => { setList(r.data); setMeta(r.meta); })
      .catch((e) => setError(errorText(e)))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const datesSearch = f.startDate && f.endDate ? `?startDate=${f.startDate}&endDate=${f.endDate}` : '';

  return (
    <>
      <section className="hero">
        <h1>Find your ride.</h1>
        <p>Cars, SUVs, bikes and vans — pick your dates and we’ll show what’s free.</p>
      </section>

      <section className="filters card">
        <label>Search<input placeholder="Creta, Honda…" value={f.search} onChange={(e) => set({ search: e.target.value })} /></label>
        <label>Type
          <select value={f.type} onChange={(e) => set({ type: e.target.value })}>
            {TYPES.map((t) => <option key={t} value={t}>{t ? t.toUpperCase() : 'All types'}</option>)}
          </select>
        </label>
        <label>From<input type="date" min={today()} value={f.startDate} onChange={(e) => set({ startDate: e.target.value })} /></label>
        <label>To<input type="date" min={f.startDate || today()} value={f.endDate} onChange={(e) => set({ endDate: e.target.value })} /></label>
        <label>Min ₹<input type="number" min="0" value={f.minPrice} onChange={(e) => set({ minPrice: e.target.value })} /></label>
        <label>Max ₹<input type="number" min="0" value={f.maxPrice} onChange={(e) => set({ maxPrice: e.target.value })} /></label>
        <label>Sort
          <select value={`${f.sortBy}:${f.order}`} onChange={(e) => { const [sortBy, order] = e.target.value.split(':'); set({ sortBy, order }); }}>
            <option value="pricePerDay:asc">Price: low to high</option>
            <option value="pricePerDay:desc">Price: high to low</option>
            <option value="year:desc">Newest first</option>
            <option value="name:asc">Name A–Z</option>
          </select>
        </label>
        <button className="btn btn-ghost" onClick={() => setSp({})}>Reset</button>
      </section>

      {f.startDate && !f.endDate && <Alert kind="info">Pick a “To” date to see only vehicles free for your trip.</Alert>}
      <Alert>{error}</Alert>
      {loading ? <p className="muted">Loading vehicles…</p> : (
        <>
          <p className="muted result-count">{meta?.total ?? 0} vehicle(s){datesSearch && ' available for your dates'}</p>
          {list.length === 0 && !error && <div className="empty card">No vehicles match these filters.</div>}
          <div className="grid">{list.map((v) => <VehicleCard key={v.id} vehicle={v} search={datesSearch} />)}</div>
          <Pagination meta={meta} onPage={(page) => set({ page })} />
        </>
      )}
    </>
  );
}
