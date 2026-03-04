const axios = require('axios');

async function testConnection() {
  try {
    console.log('Testing connection to http://127.0.0.1:5000/api/auth/login...');
    const response = await axios.post('http://127.0.0.1:5000/api/auth/login', {
      email: 'nihakpandey636@gmail.com',
      password: 'wrong_password'
    });
    console.log('Response Status:', response.status);
    console.log('Response Data:', response.data);
  } catch (error) {
    if (error.response) {
      console.log('Server Responded with Error Status:', error.response.status);
      console.log('Response Error Data:', error.response.data);
    } else {
      console.log('No response from server. Error Message:', error.message);
    }
  }
}

testConnection();
