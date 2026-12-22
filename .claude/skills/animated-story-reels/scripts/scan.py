"""Whole-frame QA: one-frame flashes (A-B-A) and sudden jumps in a 60 fps render.   python3 scan.py <video.mp4>"""
import subprocess, numpy as np, sys
src = sys.argv[1]; W, H = 108, 192
cmd = ["ffmpeg","-v","error","-i",src,"-vf",f"scale={W}:{H}:flags=area,format=gray","-f","rawvideo","-"]
fr = np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.uint8).reshape(-1, H, W).astype(np.float32)
n = len(fr); print("frames", n)
d1 = np.abs(fr[1:] - fr[:-1]).mean(axis=(1,2)); d2 = np.abs(fr[2:] - fr[:-2]).mean(axis=(1,2))
print("== one-frame flashes (A-B-A) ==")
for i in range(1, n-1):
    a, b, c = d1[i-1], d1[i], d2[i-1]
    if a > 1.2 and b > 1.2 and c < 0.35 * min(a, b): print(f"  f{i} t={i/60:.3f}s in={a:.2f} out={b:.2f} skip={c:.2f}")
print("== jump spikes ==")
k = 6
for i in range(k, len(d1)-k):
    loc = np.median(np.r_[d1[i-k:i], d1[i+1:i+k+1]])
    if d1[i] > 2.0 and d1[i] > 4 * max(loc, 0.15): print(f"  f{i}->{i+1} t={(i+1)/60:.3f}s d={d1[i]:.2f} local={loc:.2f}")
