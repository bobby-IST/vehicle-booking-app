module.exports = (list, page, limit) => {
  const total = list.length;
  const data = list.slice((page - 1) * limit, page * limit);
  return { data, meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) } };
};
