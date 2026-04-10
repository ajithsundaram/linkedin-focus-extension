"""Generate simple PNG icons for the extension using only stdlib."""
import struct, zlib, base64, os

def png(size, color=(10, 102, 194)):
    """Create a solid-color square PNG of given size."""
    r, g, b = color
    # Build raw image data: each row = filter byte + RGBA pixels
    row = bytes([0]) + bytes([r, g, b, 255] * size)
    raw = row * size
    compressed = zlib.compress(raw, 9)

    def chunk(tag, data):
        c = struct.pack('>I', len(data)) + tag + data
        return c + struct.pack('>I', zlib.crc32(tag + data) & 0xFFFFFFFF)

    ihdr_data = struct.pack('>IIBBBBB', size, size, 8, 2, 0, 0, 0)
    return (
        b'\x89PNG\r\n\x1a\n'
        + chunk(b'IHDR', ihdr_data)
        + chunk(b'IDAT', compressed)
        + chunk(b'IEND', b'')
    )

out = os.path.dirname(__file__)
for sz, name in [(16, 'icon16.png'), (48, 'icon48.png'), (128, 'icon128.png')]:
    path = os.path.join(out, name)
    with open(path, 'wb') as f:
        f.write(png(sz))
    print(f"Created {name}")
