"""Estimated word timings from a script, so scenes can be built before the voice exists.

  python3 draft_timeline.py script/<name>.json src/timelines/<name>.json [--wps 2.9] [--gap 0.25]

Same JSON format as scripts/align_vo.py. Replace it with the real alignment as soon as the voice arrives:
scene code reads times by line id + word index, so nothing else has to change.
"""
import argparse, json, re

ap = argparse.ArgumentParser()
ap.add_argument("script")
ap.add_argument("out")
ap.add_argument("--wps", type=float, default=2.9, help="average words per second")
ap.add_argument("--gap", type=float, default=0.25, help="pause between lines (s)")
a = ap.parse_args()

spec = json.load(open(a.script))
t, lines = 0.05, []
for ln in spec["lines"]:
    toks = ln["show"].split()
    # long words take longer; every word keeps a floor of 0.18 s
    mean = sum(len(re.sub(r"\W", "", x)) or 1 for x in toks) / len(toks)
    words, start = [], t
    for x in toks:
        d = max(0.18, (0.5 + 0.5 * (len(re.sub(r"\W", "", x)) or 1) / mean) / a.wps)
        words.append({"text": x, "start": round(t, 3), "end": round(t + d - 0.02, 3)})
        t += d + (0.12 if re.search(r"[,;:]$", x) else 0)
    lines.append({"id": ln["id"], "show": ln["show"], "start": round(start, 3), "end": words[-1]["end"], "words": words})
    t += a.gap
json.dump({"title": spec["title"], "duration": round(t - a.gap, 3), "lines": lines}, open(a.out, "w"), indent=1, ensure_ascii=False)
print(f"{a.out}: {len(lines)} lines, {t - a.gap:.1f} s (DRAFT timings, no voice)")
for l in lines:
    print(f"{l['start']:6.2f} {l['id']:10s} " + " ".join(f"{i}:{w['text']}" for i, w in enumerate(l["words"])))
