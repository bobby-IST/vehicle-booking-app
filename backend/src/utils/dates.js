const DAY_MS = 24 * 60 * 60 * 1000;

const todayStr = () => new Date().toISOString().slice(0, 10);
const toMs = (s) => Date.parse(`${s}T00:00:00.000Z`);
const diffDays = (start, end) => Math.round((toMs(end) - toMs(start)) / DAY_MS);

module.exports = { todayStr, toMs, diffDays };
