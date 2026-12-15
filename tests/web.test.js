import { afterEach, describe, expect, test } from 'vitest';
import { createApp } from '../src/web.js';

let server;

// Close the temporary server after each test, even if an assertion fails.
afterEach(() => {
  server?.close();
  server = undefined;
});

// Port zero lets the system choose an available port for this test.
async function request(path) {
  server = createApp().listen(0);
  const { port } = server.address();
  return fetch(`http://localhost:${port}${path}`);
}

describe('web UI', () => {
  // Check both the HTTP status and the HTML a visitor would receive.
  test('renders the dashboard', async () => {
    const response = await request('/');
    const body = await response.text();

    expect(response.status).toBe(200);
    expect(body).toContain('School Manager');
    expect(body).toContain('Manage trainees');
  });

  // An unknown URL should return a 404 and a readable error page.
  test('returns a rendered not-found page', async () => {
    const response = await request('/does-not-exist');
    const body = await response.text();

    expect(response.status).toBe(404);
    expect(body).toContain('Page not found');
  });
});
