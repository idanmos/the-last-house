# Cuts game/pbr/paving.webp into the six smaller pictures that phones load. Run from the top folder of the repository.
from PIL import Image
im = Image.open('game/pbr/paving.webp').convert('RGB')
for row, (i, s) in enumerate(((1, 1024), (4, 768))):
    for k, n in enumerate(('diff', 'nor', 'arm')):
        im.crop((k * 1536, row * 1536, (k + 1) * 1536, (row + 1) * 1536)).resize((s, s), Image.LANCZOS).save(f'game/pbr/paving_{i}_{n}.webp', quality=92, method=6)
