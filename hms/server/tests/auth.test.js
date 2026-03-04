const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');

describe('Auth API', () => {
  beforeAll(async () => {
    // Connect to test DB if needed, but here we'll use the one from server.js for simplicity
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  it('should test that true is true', () => {
    expect(true).toBe(true);
  });

  it('should get a 200 from the root endpoint', async () => {
    const res = await request(app).get('/');
    expect(res.statusCode).toEqual(200);
    expect(res.text).toContain('Hospital Management System API is running...');
  });
});
