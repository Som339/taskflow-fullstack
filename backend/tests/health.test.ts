import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../src/app.js';

describe('health route', () => {
  it('returns ok with request id', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.requestId).toBeTruthy();
    expect(res.headers['x-request-id']).toBeTruthy();
  });
});
