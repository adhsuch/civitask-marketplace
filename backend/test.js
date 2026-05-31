const http = require('http');
const start = Date.now();
http.get('http://localhost:5000/api/users/1', (res) => {
  let data = '';
  res.on('data', (chunk) => data += chunk);
  res.on('end', () => {
    console.log('Time:', Date.now() - start, 'ms');
    console.log('Size:', data.length, 'bytes');
  });
});
