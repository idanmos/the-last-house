# opening.py: how loud the recorded theme comes in over the first seconds, before (v134) and now. A sum of the gains in
# sound/ambience.js and sound/score.js, without the compressor: it is not a recording of the game.
import subprocess, os, math
import numpy as np
R = 48000; f = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../game/ascent.mp3')
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-t', '20', '-ac', '1', '-ar', str(R), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32); t = np.arange(len(x)) / R
up = lambda to, tau: to * (1 - np.exp(-t / tau)); music = up(0.61, 0.068)
old = x * up(0.89, 0.023) * music * (0.8 + 0.2 * np.exp(-t / 1.6)); new = x * up(0.89, 2.6) * music * up(0.3, 5)
db = lambda y: 20 * math.log10(max(1e-6, float(np.sqrt(np.mean(y * y)))))
pk = lambda y: 20 * math.log10(max(1e-6, float(np.abs(y).max())))
for s in (0, 1, 2, 4, 8, 15, 19): a = slice(s * R, (s + 1) * R); print(f'{s:3d} s   v134 {db(old[a]):6.1f} dB, peak {pk(old[a]):6.1f}     now {db(new[a]):6.1f} dB, peak {pk(new[a]):6.1f}')
