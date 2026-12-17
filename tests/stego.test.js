import { test, expect } from 'vitest';
import { zwEncode, zwFind, zwStrip, lsbEncode, lsbDecode } from '../src/lib/stego.js';

test('zero-width round trip, utf-8 safe', () => {
  const t = `hello${zwEncode('नमस्ते, hidden')} world`;
  expect(t.startsWith('hello')).toBe(true);
  expect(zwStrip(t)).toBe('hello world');
  expect(zwFind(t)).toEqual(['नमस्ते, hidden']);
});
test('finds several, ignores plain text', () => {
  expect(zwFind(`a${zwEncode('x')}b${zwEncode('y')}`)).toEqual(['x', 'y']);
  expect(zwFind('nothing here')).toEqual([]);
});
test('zw payload is invisible characters only', () => expect(/^[⁠​‌]+$/.test(zwEncode('abc'))).toBe(true));
test('lsb round trip only touches low bits', () => {
  const px = new Uint8ClampedArray(4 * 400).fill(200);
  const out = lsbEncode(px, 'every image here carries something');
  expect(lsbDecode(out)).toBe('every image here carries something');
  expect(out.every((v, i) => Math.abs(v - px[i]) <= 1)).toBe(true);
  for (let i = 3; i < out.length; i += 4) expect(out[i]).toBe(200); // alpha untouched
});
test('lsb decode of clean image is null', () => expect(lsbDecode(new Uint8ClampedArray(4 * 400).fill(255))).toBeNull());
test('lsb rejects too-long message', () => expect(() => lsbEncode(new Uint8ClampedArray(16), 'too long')).toThrow());
