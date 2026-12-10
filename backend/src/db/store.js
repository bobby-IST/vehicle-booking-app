// In-memory data store (Phase 1). Replaced by Supabase in Phase 3.
const store = { users: [], vehicles: [], bookings: [] };
store.reset = () => {
  store.users.length = 0;
  store.vehicles.length = 0;
  store.bookings.length = 0;
};
module.exports = store;
