"""Shorten long pauses in a voiceover and set its speed (pitch kept).

  python3 scripts/tighten_vo.py <in.mp3> public/<name>/vo.mp3 [--speed 1.08] [--keep 0.62]

--keep = longest pause left in the take, in seconds, before the speed change. Shorter pauses are untouched.
"""
import argparse, re, subprocess

ap = argparse.ArgumentParser()
ap.add_argument("src"); ap.add_argument("out")
ap.add_argument("--speed", type=float, default=1.0)
ap.add_argument("--keep", type=float, default=0.62)
a = ap.parse_args()
log = subprocess.run(["ffmpeg", "-hide_banner", "-i", a.src, "-af", "silencedetect=noise=-38dB:d=0.3", "-f", "null", "-"], capture_output=True, text=True).stderr
dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", a.src]))
sil = list(zip([float(x) for x in re.findall(r"silence_start: ([-0-9.]+)", log)], [float(x) for x in re.findall(r"silence_end: ([0-9.]+)", log)]))
segs, pos = [], 0.0
for s, e in sil:
    if e - s > a.keep:
        segs.append((pos, s + a.keep * 0.6))
        pos = e - a.keep * 0.4
segs.append((pos, dur))
f = "".join(f"[0]atrim={x}:{y},asetpts=PTS-STARTPTS,afade=t=in:d=0.008,afade=t=out:st={y - x - 0.008}:d=0.008[a{i}];" for i, (x, y) in enumerate(segs))
f += "".join(f"[a{i}]" for i in range(len(segs))) + f"concat=n={len(segs)}:v=0:a=1,atempo={a.speed}[o]"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a.src, "-filter_complex", f, "-map", "[o]", "-ar", "44100", "-b:a", "192k", a.out], check=True)
print(f"{dur:.1f} s -> {sum(y - x for x, y in segs) / a.speed:.1f} s")
