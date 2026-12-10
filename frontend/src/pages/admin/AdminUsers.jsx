import { useEffect, useState } from 'react';
import { api, errorText } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { Alert, Pagination } from '../../components/Common.jsx';

export default function AdminUsers() {
  const { user: me } = useAuth();
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  const load = () => api.get('/users', { page, limit: 10, search })
    .then((r) => { setRows(r.data); setMeta(r.meta); }).catch((e) => setError(errorText(e)));
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [page, search]);

  const setRole = async (id, role) => {
    setError('');
    try { await api.patch(`/users/${id}/role`, { role }); load(); } catch (e) { setError(errorText(e)); }
  };

  return (
    <>
      <div className="page-head"><h1>Users</h1><input placeholder="Search name or email" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} /></div>
      <Alert>{error}</Alert>
      <div className="card table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th></tr></thead>
          <tbody>
            {rows.map((u) => (
              <tr key={u.id}>
                <td><b>{u.name}</b></td><td>{u.email}</td><td>{u.phone || '—'}</td>
                <td>
                  {u.id === me.id ? <span className="badge badge-confirmed">admin (you)</span> : (
                    <select value={u.role} onChange={(e) => setRole(u.id, e.target.value)}><option>user</option><option>admin</option></select>
                  )}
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
