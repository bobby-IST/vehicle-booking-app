const crypto = require('crypto');
const store = require('../db/store');

const userRepository = {
  async create({ name, email, passwordHash, phone = null, role = 'user' }) {
    const now = new Date().toISOString();
    const user = {
      id: crypto.randomUUID(),
      name,
      email: email.toLowerCase(),
      passwordHash,
      phone,
      role,
      createdAt: now,
      updatedAt: now,
    };
    store.users.push(user);
    return user;
  },
  async findById(id) { return store.users.find((u) => u.id === id) || null; },
  async findByEmail(email) { return store.users.find((u) => u.email === email.toLowerCase()) || null; },
  async findAll({ role, search } = {}) {
    let list = [...store.users];
    if (role) list = list.filter((u) => u.role === role);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((u) => u.name.toLowerCase().includes(q) || u.email.includes(q));
    }
    return list;
  },
  async update(id, patch) {
    const user = await this.findById(id);
    if (!user) return null;
    Object.assign(user, patch, { updatedAt: new Date().toISOString() });
    return user;
  },
};
module.exports = userRepository;
