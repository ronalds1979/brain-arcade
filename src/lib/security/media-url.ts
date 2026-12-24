// 🛡️ Sentinel: Validate question media URLs to prevent client-side SSRF, mixed content, and scheme/credential abuse
const MAX_MEDIA_URL_LENGTH = 2048;

function isPrivateIp4(a: number, b: number): boolean {
  return (
    a === 0 || a === 10 || a === 127 || a >= 224 || (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) || (a === 198 && (b === 18 || b === 19))
  );
}

function isBlockedHost(rawHost: string): boolean {
  const host = rawHost.replace(/^\[|\]$/g, '').replace(/\.+$/, '').toLowerCase();
  if (!host || host === 'localhost' || /\.(?:localhost|local|internal)$/.test(host)) return true;
  const ipv4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
  if (ipv4) return ipv4.slice(1).map(Number).some((n) => n > 255) || isPrivateIp4(Number(ipv4[1]), Number(ipv4[2]));
  if (!host.includes(':')) return false;
  if (host === '::' || host === '::1' || /^(fe[89ab]|fc|fd|fec0|ff|2002:|64:ff9b:|2001:db8:|2001::)/.test(host)) return true;
  const v4 = /^::ffff:(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
  if (v4) return isPrivateIp4(Number(v4[1]), Number(v4[2]));
  const hex = /^::(?:ffff:)?([0-9a-f]{1,4}):([0-9a-f]{1,4})$/.exec(host);
  return hex ? isPrivateIp4((parseInt(hex[1], 16) >> 8) & 0xff, parseInt(hex[1], 16) & 0xff) : /^::([0-9a-f]{1,4})$/.test(host);
}

export function sanitizeMediaUrl(raw?: string | null): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > MAX_MEDIA_URL_LENGTH || /[\u0000-\u001f\u007f\\]/.test(trimmed)) return null;
  if (trimmed.startsWith('/')) return trimmed.startsWith('//') ? null : trimmed;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' && !parsed.username && !parsed.password && !isBlockedHost(parsed.hostname) ? parsed.toString() : null;
  } catch {
    return null;
  }
}
