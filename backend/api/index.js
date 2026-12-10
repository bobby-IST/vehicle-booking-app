// Vercel serverless entry. Exports the Express app (no listen()).
const app = require('../src/app');
const { seed } = require('../src/seed');
seed();
module.exports = app;
