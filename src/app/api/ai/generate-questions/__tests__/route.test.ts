import { describe, expect, it } from 'vitest';
import nextConfig from '../../../../../../next.config';
import { POST } from '../route';

describe('POST /api/ai/generate-questions security guards', () => {
  it('blocks cross-site and cross-origin requests with 403', async () => {
    const crossSiteReq = new Request('http://localhost:3000/api/ai/generate-questions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Sec-Fetch-Site': 'cross-site',
      },
      body: JSON.stringify({ topicOrText: 'Solar System' }),
    });
    const crossSiteRes = await POST(crossSiteReq);
    expect(crossSiteRes.status).toBe(403);
    expect(crossSiteRes.headers.get('cache-control')).toBe('private, no-store');

    const crossOriginReq = new Request('http://localhost:3000/api/ai/generate-questions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'https://evil.example',
      },
      body: JSON.stringify({ topicOrText: 'Solar System' }),
    });
    const crossOriginRes = await POST(crossOriginReq);
    expect(crossOriginRes.status).toBe(403);
  });

  it('enforces per-client rate limiting with 429 and Retry-After', async () => {
    const originalKey = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;
    try {
      let lastRes: Response | null = null;
      for (let i = 0; i < 11; i += 1) {
        const req = new Request('http://localhost:3000/api/ai/generate-questions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-forwarded-for': '203.0.113.99',
            Origin: 'http://localhost:3000',
            'Sec-Fetch-Site': 'same-origin',
          },
          body: JSON.stringify({ topicOrText: 'World History' }),
        });
        lastRes = await POST(req);
        if (i < 10) {
          expect(lastRes.status).toBe(503);
          const payload = (await lastRes.json()) as { error: string };
          expect(payload.error).not.toContain('GEMINI_API_KEY');
        }
      }
      expect(lastRes?.status).toBe(429);
      expect(Number(lastRes?.headers.get('retry-after'))).toBeGreaterThanOrEqual(1);
    } finally {
      if (originalKey !== undefined) {
        process.env.GEMINI_API_KEY = originalKey;
      }
    }
  });

  it('configures baseline HTTP security headers and disables X-Powered-By in next.config.ts', async () => {
    expect(nextConfig.poweredByHeader).toBe(false);
    const rules = await nextConfig.headers?.();
    const globalRule = rules?.find((r) => r.source === '/:path*');
    const headerMap = new Map(globalRule?.headers.map((h) => [h.key, h.value]) ?? []);
    expect(headerMap.get('X-Content-Type-Options')).toBe('nosniff');
    expect(headerMap.get('X-Frame-Options')).toBe('DENY');
    expect(headerMap.get('Referrer-Policy')).toBe('strict-origin-when-cross-origin');
    expect(headerMap.get('Strict-Transport-Security')).toContain('max-age=31536000');
  });
});
