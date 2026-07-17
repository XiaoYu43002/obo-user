import struct
import zlib
import os

def png(w, h, rgba):
    def chunk(t, d):
        return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xFFFFFFFF)
    raw = b''.join(b'\x00' + bytes([rgba[0], rgba[1], rgba[2], rgba[3]] * w) for _ in range(h))
    return (
        b'\x89PNG\r\n\x1a\n'
        + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 6, 0, 0, 0))
        + chunk(b'IDAT', zlib.compress(raw))
        + chunk(b'IEND', b'')
    )

base = os.path.join(os.path.dirname(__file__), '..', 'src', 'static', 'tab')
if not os.path.isdir(base):
    os.makedirs(base)
pairs = [
    ('home', 'home-active'),
    ('search', 'search-active'),
    ('booking', 'booking-active'),
    ('user', 'user-active'),
]
for n1, n2 in pairs:
    open(os.path.join(base, n1 + '.png'), 'wb').write(png(48, 48, (148, 163, 184, 255)))
    open(os.path.join(base, n2 + '.png'), 'wb').write(png(48, 48, (2, 132, 199, 255)))
print('icons ok')
