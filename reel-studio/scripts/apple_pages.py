"""Split a reel's timeline into typed headline 'pages' for the Apple-style edit.

  python3 scripts/apple_pages.py src/timelines/microsoft-openai-hi.json src/storyboard/ep4-pages.json

Each line's words are grouped into pages of at most 2 visual lines x ~20 characters.
One accent word per page (blue) comes from ACCENT below.
"""
import json, sys

ACCENT = {
    "hook1": ["$1", "non-profit"], "hook2": ["$135", "₹12"], "name": ["OpenAI."], "founded": ["2015", "insaaniyat"],
    "compute": ["computer...", "paisa."], "cash": ["paisa", "Azure"], "chatgpt": ["ChatGPT", "raaton-raat"],
    "allin": ["daanv", "$10"], "total": ["$13"], "crazy": ["paagalpan"], "fired": ["board", "nikaal"],
    "offer": ["Microsoft", "OpenAI", "peeche"], "back": ["wapas"], "rival": ["Microsoft", "competitor"],
    "restructure": ["2025", "for-profit", "27%"], "outro1": ["jeet"], "outro2": ["$13", "rival"],
}
MAXC, MAXL = 20, 3

tl = json.load(open(sys.argv[1]))
out = []
for ln in tl["lines"]:
    words = [w["text"].replace("...", "…") for w in ln["words"]]
    pages, page, row = [], [], []
    def flush_row():
        global row
    rows = []
    cur, cur_len = [], 0
    for i, wd in enumerate(words):
        add = len(wd) + (1 if cur else 0)
        if cur and cur_len + add > MAXC:
            rows.append(cur); cur, cur_len = [], 0
            add = len(wd)
        cur.append(i); cur_len += add
    if cur:
        rows.append(cur)
    # no orphan page: a short last row joins the row before it when it fits, else the previous page
    if len(rows) > 1 and sum(len(words[i]) + 1 for i in rows[-1]) <= 12:
        tail = rows.pop()
        if sum(len(words[i]) + 1 for i in rows[-1] + tail) <= MAXC + 6:
            rows[-1] += tail
        else:
            rows.append(tail)
    # balance pages: avoid a final page with one row when the previous page is full
    if len(rows) % MAXL == 1 and len(rows) > MAXL:
        MAXL_ = 2
    else:
        MAXL_ = MAXL
    for k in range(0, len(rows), MAXL_):
        pg = rows[k:k + MAXL_]
        idx = [i for r in pg for i in r]
        acc = next((i for i in idx if any(ln["words"][i]["text"].startswith(a) for a in ACCENT.get(ln["id"], []))), None)
        pages.append({"rows": pg, "accent": acc})
    out.append({"id": ln["id"], "words": words, "pages": pages})
json.dump(out, open(sys.argv[2], "w"), ensure_ascii=False, indent=1)
for l in out:
    print(l["id"], [[" ".join(l["words"][i] for i in r) for r in p["rows"]] for p in l["pages"]])
