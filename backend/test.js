const jwt = require('jsonwebtoken');
const http = require('http');
require('dotenv').config();

const token = jwt.sign(
  { userId: 'test-teacher-id', tenantId: 'test-tenant-id', role: 'Teacher' },
  process.env.JWT_SECRET || 'secret',
  { expiresIn: '1h' }
);

const options = {
  hostname: '127.0.0.1',
  port: 5000,
  path: '/api/v1/elearning/homework',
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${token}`
  }
};

const req = http.request(options, res => {
  let data = '';
  res.on('data', chunk => {
    data += chunk;
  });
  res.on('end', () => {
    console.log('Status Code:', res.statusCode);
    console.log('Response:', data);
  });
});

req.on('error', error => {
  console.error('Error:', error.message);
});

req.end();
