"""Same QA on a 6x8 tile grid: finds small pops a whole-frame average hides. Rows 6-7 (captions, progress) are skipped.   python3 tiles.py <video.mp4>"""
import subprocess, numpy as np, sys, collections
src = sys.argv[1]; W, H = 216, 384; TX, TY = 6, 8
cmd = ["ffmpeg","-v","error","-i",src,"-vf",f"scale={W}:{H}:flags=area,format=gray","-f","rawvideo","-"]
fr = np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.uint8).reshape(-1, H, W).astype(np.float32)
n = len(fr); t = fr.reshape(n, TY, H // TY, TX, W // TX)
d1 = np.abs(t[1:] - t[:-1]).mean(axis=(2, 4)); d2 = np.abs(t[2:] - t[:-2]).mean(axis=(2, 4))
ev = collections.OrderedDict()
def add(f, kind, ty, tx, d):
    if ty in (6, 7): return                     # caption + progress rows (chunk swaps are by design)
    ev.setdefault(f // 4, []).append((f, kind, ty, d))
for i in range(1, n - 1):
    a, b, c = d1[i - 1], d1[i], d2[i - 1]
    m = (a > 4) & (b > 4) & (c < 0.3 * np.minimum(a, b))
    for ty, tx in zip(*np.nonzero(m)): add(i, "flash", ty, tx, a[ty, tx])
k = 5
for i in range(k, n - 1 - k):
    med = np.median(np.concatenate([d1[i - k:i], d1[i + 1:i + k + 1]]), axis=0)
    m = (d1[i] > 6) & (d1[i] > 5 * np.maximum(med, 0.4))
    for ty, tx in zip(*np.nonzero(m)): add(i + 1, "jump", ty, tx, d1[i][ty, tx])
for key, items in sorted(ev.items()):
    f0 = min(i[0] for i in items)
    print(f"f{f0:5d} t={f0/60:6.3f}s {','.join(sorted(set(i[1] for i in items))):11s} rows={sorted(set(int(i[2]) for i in items))} n={len(items):3d} max={max(i[3] for i in items):.1f}")
