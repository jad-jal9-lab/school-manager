import { afterEach, describe, expect, test } from 'vitest';
import { createApp } from '../src/web.js';

let server;

afterEach(() => {
  server?.close();
  server = undefined;
});

async function request(path) {
  server = createApp().listen(0);
  const { port } = server.address();
  return fetch(`http://localhost:${port}${path}`);
}

describe('web UI', () => {
  test('renders the dashboard', async () => {
    const response = await request('/');
    const body = await response.text();

    expect(response.status).toBe(200);
    expect(body).toContain('School Manager');
    expect(body).toContain('Manage trainees');
  });

  test('returns a rendered not-found page', async () => {
    const response = await request('/does-not-exist');
    const body = await response.text();

    expect(response.status).toBe(404);
    expect(body).toContain('Page not found');
  });
});
