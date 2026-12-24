import { describe, expect, it } from 'vitest';
import { sanitizeMediaUrl } from '../media-url';

describe('sanitizeMediaUrl', () => {
  it('allows safe https URLs and single-slash relative asset paths', () => {
    expect(sanitizeMediaUrl('https://example.com/diagram.png')).toBe('https://example.com/diagram.png');
    expect(sanitizeMediaUrl('  /icons/icon-192.png  ')).toBe('/icons/icon-192.png');
  });

  it('rejects non-https schemes, protocol-relative URLs, credentials, and control chars', () => {
    expect(sanitizeMediaUrl('http://example.com/img.png')).toBeNull();
    expect(sanitizeMediaUrl('javascript:alert(1)')).toBeNull();
    expect(sanitizeMediaUrl('data:image/svg+xml,<svg></svg>')).toBeNull();
    expect(sanitizeMediaUrl('//evil.example/img.png')).toBeNull();
    expect(sanitizeMediaUrl('/\\evil.example/img.png')).toBeNull();
    expect(sanitizeMediaUrl('https://user:pass@example.com/img.png')).toBeNull();
    expect(sanitizeMediaUrl('https://example.com/\nimg.png')).toBeNull();
  });

  it('blocks loopback, private, link-local, and special-use IPv4/IPv6 hosts', () => {
    expect(sanitizeMediaUrl('https://localhost/a.png')).toBeNull();
    expect(sanitizeMediaUrl('https://127.0.0.1./a.png')).toBeNull();
    expect(sanitizeMediaUrl('https://169.254.169.254/latest')).toBeNull();
    expect(sanitizeMediaUrl('https://192.168.1.10/a.png')).toBeNull();
    expect(sanitizeMediaUrl('https://[::1]/a.png')).toBeNull();
    expect(sanitizeMediaUrl('https://[::ffff:127.0.0.1]/a.png')).toBeNull();
    expect(sanitizeMediaUrl('https://[2002:7f00:1::]/a.png')).toBeNull();
    expect(sanitizeMediaUrl('https://printer.local./a.png')).toBeNull();
  });
});
