const http = require('http');

const data = JSON.stringify({
  email: 'nihakpandey636@gmail.com',
  password: 'nihal@@4321'
});

const options = {
  hostname: '127.0.0.1',
  port: 5000,
  path: '/api/auth/login',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

const req = http.request(options, (res) => {
  console.log(`Status Code: ${res.statusCode}`);
  res.on('data', (d) => {
    process.stdout.write(d);
  });
});

req.on('error', (error) => {
  console.error('Error Code:', error.code);
  console.error('Error Message:', error.message);
});

req.write(data);
req.end();
