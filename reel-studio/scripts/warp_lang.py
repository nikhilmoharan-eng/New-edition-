"""Re-time the Hindi house-style edit of The $14B Hire to an English take (same 17 lines).

  python3 scripts/warp_lang.py src/timelines/meta-scale-hi.json src/timelines/meta-scale-alice.json \
      meta-scale-alice/vo.wav out/alice-en-props.json

Anchors: every line's start and end, plus the words both languages share (numbers, names, AI, 49%, ...),
plus a few hand pairs (alag~walk, insaan~person, mehngi~expensive). The English hook has no rupee line,
so the edit jumps from the deal card straight to the twist (the converter scene is skipped).
Also writes the English words for the text layer.
"""
import difflib, json, re, sys

hi, en = json.load(open(sys.argv[1])), json.load(open(sys.argv[2]))
norm = lambda s: re.sub(r"[^a-z0-9$%]", "", s.lower().replace("openai", "openai"))
HAND = {"split": [("alag", "walk")], "reframe": [("insaan", "person."), ("khareeda.", "person.")], "outro2": [("mehngi?", "expensive")], "hook2": [("nahi...", "company.")]}
pairs = [(0.0, 0.0)]
for lh, le in zip(hi["lines"], en["lines"]):
    assert lh["id"] == le["id"]
    pairs.append((le["start"], lh["start"]))
    hw = [norm(w["text"]) for w in lh["words"]]
    ew = [norm(w["text"]) for w in le["words"]]
    for blk in difflib.SequenceMatcher(None, hw, ew, autojunk=False).get_matching_blocks():
        for k in range(blk.size):
            pairs.append((le["words"][blk.b + k]["start"], lh["words"][blk.a + k]["start"]))
    for h, e in HAND.get(lh["id"], []):
        hi_i = next((i for i, w in enumerate(lh["words"]) if w["text"].lower().startswith(h.rstrip(".?").lower())), None)
        en_i = next((i for i, w in enumerate(le["words"]) if w["text"].lower().startswith(e.rstrip(".?").lower())), None)
        if hi_i is not None and en_i is not None:
            pairs.append((le["words"][en_i]["start"], lh["words"][hi_i]["start"]))
    if lh["id"] == "hook1":
        # skip the rupee converter (Hindi 5.1–8.7 s): the English hook ends on the deal card, then jumps to the twist
        pairs = [q for q in pairs if not (q[0] >= le["words"][-1]["start"] and q[1] > 5.0)]
        pairs.append((le["end"], 5.0))
        pairs.append((le["end"] + 0.03, 8.62))
    else:
        pairs.append((le["end"], lh["end"]))
tail = 1.3
pairs.append((en["duration"] + tail, hi["duration"] + tail))
out, last = [], (-1, -1)
for a, b in sorted(pairs):
    if a > last[0] + 1e-3 and b > last[1] + 1e-3:
        out.append([round(a, 3), round(b, 3)]); last = (a, b)
props = {
    "vo": sys.argv[3], "warp": out, "durationSec": round(en["duration"] + tail, 2),
    "en": {"lines": [{"id": l["id"], "start": l["start"], "end": l["end"], "words": [{"text": w["text"], "start": w["start"]} for w in l["words"]]} for l in en["lines"]]},
}
json.dump(props, open(sys.argv[4], "w"), ensure_ascii=False)
print(f"{len(out)} anchors; English take {en['duration']:.1f} s -> video {props['durationSec']} s")
