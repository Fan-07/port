"""Hide a message in the lowest bits of a PNG's R, G, B channels (same format as src/lib/stego.js).

usage: python3 scripts/embed-lsb.py in.png out.png "message"
"""
import sys
from PIL import Image

src, dst, msg = sys.argv[1], sys.argv[2], sys.argv[3]
img = Image.open(src).convert('RGBA')
body = msg.encode('utf-8')
payload = b'FWN' + len(body).to_bytes(2, 'big') + body
bits = [(b >> (7 - i)) & 1 for b in payload for i in range(8)]
px = bytearray(img.tobytes())
slots = (i for i in range(len(px)) if i % 4 != 3)
for bit in bits:
    i = next(slots)
    px[i] = (px[i] & 0xFE) | bit
Image.frombytes('RGBA', img.size, bytes(px)).convert('RGB').save(dst, optimize=True)
print(f'hid {len(body)} bytes in {dst}')
