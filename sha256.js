// Streaming SHA-256, so a large APK is hashed in pieces and never has to fit in memory at once.
const P = [];
for (let n = 2; P.length < 64; n++) if (P.every((p) => n % p)) P.push(n);
const frac = (x) => Math.floor((x - Math.floor(x)) * 4294967296) >>> 0;
const K = Uint32Array.from(P.map((p) => frac(Math.cbrt(p))));
const IV = Uint32Array.from(P.slice(0, 8).map((p) => frac(Math.sqrt(p))));
const ror = (x, n) => (x >>> n) | (x << (32 - n));

export class Sha256 {
  constructor() {
    this.h = Uint32Array.from(IV);
    this.w = new Uint32Array(64);
    this.tail = new Uint8Array(64);
    this.tailLen = 0;
    this.total = 0;
  }
  block(d, o) {
    const w = this.w, h = this.h;
    for (let i = 0; i < 16; i++, o += 4) w[i] = (d[o] << 24) | (d[o + 1] << 16) | (d[o + 2] << 8) | d[o + 3];
    for (let i = 16; i < 64; i++) {
      const a = w[i - 15], b = w[i - 2];
      w[i] = (w[i - 16] + (ror(a, 7) ^ ror(a, 18) ^ (a >>> 3)) + w[i - 7] + (ror(b, 17) ^ ror(b, 19) ^ (b >>> 10))) | 0;
    }
    let a = h[0], b = h[1], c = h[2], d2 = h[3], e = h[4], f = h[5], g = h[6], hh = h[7];
    for (let i = 0; i < 64; i++) {
      const t1 = (hh + (ror(e, 6) ^ ror(e, 11) ^ ror(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
      const t2 = ((ror(a, 2) ^ ror(a, 13) ^ ror(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      hh = g; g = f; f = e; e = (d2 + t1) | 0; d2 = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    h[0] += a; h[1] += b; h[2] += c; h[3] += d2; h[4] += e; h[5] += f; h[6] += g; h[7] += hh;
  }
  update(data) {
    this.total += data.length;
    let i = 0;
    if (this.tailLen) {
      const take = Math.min(64 - this.tailLen, data.length);
      this.tail.set(data.subarray(0, take), this.tailLen);
      this.tailLen += take; i = take;
      if (this.tailLen < 64) return this;
      this.block(this.tail, 0); this.tailLen = 0;
    }
    for (; i + 64 <= data.length; i += 64) this.block(data, i);
    if (i < data.length) { this.tail.set(data.subarray(i), 0); this.tailLen = data.length - i; }
    return this;
  }
  hex() {
    const bits = this.total * 8, pad = new Uint8Array(((this.tailLen < 56 ? 56 : 120) - this.tailLen) + 8);
    pad[0] = 0x80;
    const dv = new DataView(pad.buffer);
    dv.setUint32(pad.length - 8, Math.floor(bits / 4294967296));
    dv.setUint32(pad.length - 4, bits >>> 0);
    const total = this.total;
    this.update(pad); this.total = total;
    return Array.from(this.h, (v) => v.toString(16).padStart(8, "0")).join("");
  }
}

/** Hashes a File in 4 MB pieces. onProgress gets a number from 0 to 1. */
export async function hashFile(file, onProgress) {
  const sha = new Sha256(), step = 4 * 1024 * 1024;
  for (let at = 0; at < file.size; at += step) {
    sha.update(new Uint8Array(await file.slice(at, at + step).arrayBuffer()));
    if (onProgress) onProgress(Math.min(1, (at + step) / file.size));
  }
  return sha.hex();
}
