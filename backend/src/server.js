const https = require('https');
const app = require('./app');
const config = require('./config/env');
const { seed } = require('./seed');

seed();

const useHttps = process.argv.includes('--https') || process.env.HTTPS === 'true';

if (useHttps) {
  // Local HTTPS with a throw-away self-signed certificate (development only).
  const selfsigned = require('selfsigned');
  const pems = selfsigned.generate([{ name: 'commonName', value: 'localhost' }], {
    days: 30,
    keySize: 2048,
    algorithm: 'sha256',
    extensions: [{ name: 'subjectAltName', altNames: [{ type: 2, value: 'localhost' }, { type: 7, ip: '127.0.0.1' }] }],
  });
  https.createServer({ key: pems.private, cert: pems.cert }, app).listen(config.port, () => {
    console.log(`Vehicle Booking API running on https://localhost:${config.port}  (${config.env}, self-signed cert)`);
    console.log('In Thunder Client: Settings -> turn OFF "SSL certificate verification"');
  });
} else {
  app.listen(config.port, () => {
    console.log(`Vehicle Booking API running on http://localhost:${config.port}  (${config.env})`);
    console.log(`Admin: ${config.adminEmail}   Demo user: user@example.com`);
  });
}
