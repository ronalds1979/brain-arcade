import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcInput = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function encodePng(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  const stride = width * 4 + 1;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * stride;
    raw[rowStart] = 0; // filter type 0
    rgba.copy(raw, rowStart + 1, y * width * 4, (y + 1) * width * 4);
  }

  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function mix(a, b, t) {
  return a + (b - a) * clamp(t, 0, 1);
}

function pointToSegmentDist(px, py, ax, ay, bx, by) {
  const vx = bx - ax;
  const vy = by - ay;
  const wx = px - ax;
  const wy = py - ay;
  const c1 = vx * wx + vy * wy;
  if (c1 <= 0) return Math.hypot(px - ax, py - ay);
  const c2 = vx * vx + vy * vy;
  if (c2 <= c1) return Math.hypot(px - bx, py - by);
  const b = c1 / c2;
  return Math.hypot(px - (ax + b * vx), py - (ay + b * vy));
}

function pointInPolygon(px, py, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const xi = pts[i][0];
    const yi = pts[i][1];
    const xj = pts[j][0];
    const yj = pts[j][1];
    const intersect = yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function drawIcon(size, maskable = false) {
  const rgba = Buffer.alloc(size * size * 4);
  const pad = maskable ? 0 : size * 0.04;
  const corner = maskable ? 0 : size * 0.22;

  // Lightning bolt normalized coordinates inside [-1, 1]
  const scale = maskable ? 0.56 : 0.72;
  const toNorm = (v) => (v / size - 0.5) * 2;
  const bolt = [
    [0.08, -0.78],
    [-0.46, 0.06],
    [-0.04, 0.06],
    [-0.18, 0.78],
    [0.48, -0.08],
    [0.05, -0.08],
  ].map(([x, y]) => [x * scale, y * scale]);

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const idx = (y * size + x) * 4;

      // Rounded rect SDF for non-maskable icons
      let alpha = 1;
      if (!maskable) {
        const cx = clamp(x, pad + corner, size - pad - corner);
        const cy = clamp(y, pad + corner, size - pad - corner);
        const dist = Math.hypot(x - cx, y - cy);
        if (x < pad + corner || x > size - pad - corner || y < pad + corner || y > size - pad - corner) {
          alpha = clamp(corner - dist + 1, 0, 1);
        }
      }

      if (alpha <= 0) {
        rgba[idx] = 0;
        rgba[idx + 1] = 0;
        rgba[idx + 2] = 0;
        rgba[idx + 3] = 0;
        continue;
      }

      const nx = toNorm(x);
      const ny = toNorm(y);
      const rCenter = Math.hypot(nx, ny);

      // Deep obsidian base + radial violet/cyan arcade aura
      let r = mix(22, 9, clamp(rCenter * 1.05, 0, 1));
      let g = mix(20, 11, clamp(rCenter * 1.05, 0, 1));
      let b = mix(54, 20, clamp(rCenter * 1.05, 0, 1));

      // Subtle purple-to-cyan diagonal glow behind emblem
      const glowFactor = Math.exp(-rCenter * rCenter * 2.8);
      const diag = clamp((nx + ny + 1) * 0.5, 0, 1);
      r += glowFactor * mix(124, 6, diag) * 0.45;
      g += glowFactor * mix(58, 182, diag) * 0.45;
      b += glowFactor * mix(237, 212, diag) * 0.5;

      // Subtle outer neon border ring
      if (!maskable) {
        const edgeDist = Math.min(x - pad, size - pad - x, y - pad, size - pad - y);
        if (edgeDist >= 0 && edgeDist < size * 0.03) {
          const borderMix = 0.55 * (1 - edgeDist / (size * 0.03));
          r = mix(r, mix(124, 6, diag), borderMix);
          g = mix(g, mix(58, 182, diag), borderMix);
          b = mix(b, mix(237, 212, diag), borderMix);
        }
      }

      // Compute distance to bolt polygon for crisp anti-aliased edge + neon halo
      const inside = pointInPolygon(nx, ny, bolt);
      let minEdge = Infinity;
      for (let i = 0; i < bolt.length; i += 1) {
        const a = bolt[i];
        const bPt = bolt[(i + 1) % bolt.length];
        minEdge = Math.min(minEdge, pointToSegmentDist(nx, ny, a[0], a[1], bPt[0], bPt[1]));
      }

      const halo = Math.exp(-minEdge * 12) * 0.7;
      r = clamp(r + halo * 80, 0, 255);
      g = clamp(g + halo * 165, 0, 255);
      b = clamp(b + halo * 255, 0, 255);

      const aa = 2.5 / size;
      const fill = inside ? 1 : clamp(1 - minEdge / aa, 0, 1);
      if (fill > 0) {
        const grad = clamp((ny + 0.6) / 1.2, 0, 1);
        const br = mix(250, 34, grad); // Electric gold/white -> bright cyan
        const bg = mix(204, 211, grad);
        const bb = mix(21, 238, grad);
        r = mix(r, br, fill);
        g = mix(g, bg, fill);
        b = mix(b, bb, fill);
      }

      rgba[idx] = Math.round(clamp(r, 0, 255));
      rgba[idx + 1] = Math.round(clamp(g, 0, 255));
      rgba[idx + 2] = Math.round(clamp(b, 0, 255));
      rgba[idx + 3] = Math.round(alpha * 255);
    }
  }

  return encodePng(size, size, rgba);
}

const outDir = path.resolve(process.cwd(), 'public', 'icons');
fs.mkdirSync(outDir, { recursive: true });

fs.writeFileSync(path.join(outDir, 'icon-192.png'), drawIcon(192, false));
fs.writeFileSync(path.join(outDir, 'icon-512.png'), drawIcon(512, false));
fs.writeFileSync(path.join(outDir, 'icon-maskable-512.png'), drawIcon(512, true));
fs.writeFileSync(path.join(outDir, 'apple-touch-icon.png'), drawIcon(180, false));

console.log('Generated BrainArcade PWA icons in public/icons');
