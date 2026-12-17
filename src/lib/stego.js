// steganography helpers used across the page.
//
// zero-width text: a message hides inside normal text as invisible characters.
//   U+2060 marks start/end, U+200B is a 0 bit, U+200C is a 1 bit (utf-8 bytes, msb first).
// lsb image: a message hides in the lowest bit of the R, G, B channels, row by row.
//   payload = "FWN" + 2-byte big-endian length + utf-8 bytes. scripts/embed-lsb.py writes it.

const MARK = '⁠', ZERO = '​', ONE = '‌';
const MAGIC = [70, 87, 78]; // "FWN"

const toBits = (bytes) => [...bytes].flatMap((b) => Array.from({ length: 8 }, (_, i) => (b >> (7 - i)) & 1));
const fromBits = (bits) => {
  const out = new Uint8Array(Math.floor(bits.length / 8));
  for (let i = 0; i < out.length; i++) for (let k = 0; k < 8; k++) out[i] = (out[i] << 1) | bits[i * 8 + k];
  return out;
};

export function zwEncode(msg) {
  return MARK + toBits(new TextEncoder().encode(msg)).map((b) => (b ? ONE : ZERO)).join('') + MARK;
}

export function zwFind(text) {
  const re = new RegExp(`${MARK}([${ZERO}${ONE}]+)${MARK}`, 'g');
  return [...text.matchAll(re)].map((m) => new TextDecoder().decode(fromBits([...m[1]].map((c) => (c === ONE ? 1 : 0)))));
}

export const zwStrip = (text) => text.replace(new RegExp(`${MARK}[${ZERO}${ONE}]*${MARK}`, 'g'), '');

// indexes of the R, G, B bytes in an RGBA buffer, in order
function* rgbSlots(len) { for (let i = 0; i < len; i++) if (i % 4 !== 3) yield i; }

export function lsbEncode(rgba, msg) {
  const body = new TextEncoder().encode(msg);
  const bits = toBits([...MAGIC, body.length >> 8, body.length & 255, ...body]);
  const out = new Uint8ClampedArray(rgba);
  const slots = rgbSlots(out.length);
  for (const bit of bits) {
    const { value: i, done } = slots.next();
    if (done) throw new Error('image too small for message');
    out[i] = (out[i] & 0xfe) | bit;
  }
  return out;
}

export function lsbDecode(rgba) {
  const slots = rgbSlots(rgba.length);
  const read = (nBytes) => {
    const bits = [];
    for (let k = 0; k < nBytes * 8; k++) { const { value: i, done } = slots.next(); if (done) return null; bits.push(rgba[i] & 1); }
    return fromBits(bits);
  };
  const head = read(5);
  if (!head || head[0] !== MAGIC[0] || head[1] !== MAGIC[1] || head[2] !== MAGIC[2]) return null;
  const body = read((head[3] << 8) | head[4]);
  return body ? new TextDecoder().decode(body) : null;
}
