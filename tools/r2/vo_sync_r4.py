"""MT03A01_L02_S08 round 4, point 6 ("In all the pages the number is not being highlighted with the sync of VO just like file 1,
and 2"): from each clip's word marks (vo_words_r2.json: [start 0..1, char position, word]) the moments a number, a digit or a
column is SAID. The page lights the matching thing on the screen exactly while it is said (File2's rule H1 / H3).

events(text, words) -> [[t0, t1, kind, ...]], t0 / t1 as fractions of the clip:
  ["n", value]          a whole number (10 or more) - every visible number with that value lights
  ["d", col, slot]      a digit in a column line («इकाई: दो और तीन, पाँच»): slot a / b / c (the carry) / q of the page's sentence
  ["dv", col, value]    a count of a column («तीन इकाइयाँ»): the sentence's digit in that column with that value
  ["col", col]          a column named (इकाई / दहाई / सैकड़ा): the table's column beats, or the sentence's column lights
"""
import re

UNITS = ["शून्य", "एक", "दो", "तीन", "चार", "पाँच", "छह", "सात", "आठ", "नौ", "दस", "ग्यारह", "बारह", "तेरह", "चौदह", "पंद्रह", "सोलह",
         "सत्रह", "अठारह", "उन्नीस", "बीस", "इक्कीस", "बाईस", "तेईस", "चौबीस", "पच्चीस", "छब्बीस", "सत्ताईस", "अट्ठाईस", "उनतीस", "तीस",
         "इकतीस", "बत्तीस", "तैंतीस", "चौंतीस", "पैंतीस", "छत्तीस", "सैंतीस", "अड़तीस", "उनतालीस", "चालीस", "इकतालीस", "बयालीस",
         "तैंतालीस", "चौवालीस", "पैंतालीस", "छियालीस", "सैंतालीस", "अड़तालीस", "उनचास", "पचास", "इक्यावन", "बावन", "तिरपन", "चौवन",
         "पचपन", "छप्पन", "सत्तावन", "अट्ठावन", "उनसठ", "साठ", "इकसठ", "बासठ", "तिरसठ", "चौंसठ", "पैंसठ", "छियासठ", "सड़सठ", "अड़सठ",
         "उनहत्तर", "सत्तर", "इकहत्तर", "बहत्तर", "तिहत्तर", "चौहत्तर", "पचहत्तर", "छिहत्तर", "सतहत्तर", "अठहत्तर", "उनासी", "अस्सी",
         "इक्यासी", "बयासी", "तिरासी", "चौरासी", "पचासी", "छियासी", "सत्तासी", "अट्ठासी", "नवासी", "नब्बे", "इक्यानवे", "बानवे",
         "तिरानवे", "चौरानवे", "पचानवे", "छियानवे", "सत्तानवे", "अट्ठानवे", "निन्यानवे"]
NUM = {w: i for i, w in enumerate(UNITS)}
NUM.update({"छः": 6, "पांच": 5})
HUNDRED = "सौ"
COLS = {"इकाई": "o", "इकाइयाँ": "o", "इकाइयों": "o", "दहाई": "t", "दहाइयाँ": "t", "दहाइयों": "t", "सैकड़ा": "h", "सैकड़े": "h", "सैकड़ों": "h"}
NEXT = {"o": "t", "t": "h"}
END = "।!?"


def _tokens(text, words):
    """the clip's words with their char span and start; .end_t = the next word's start (or 1)"""
    out = []
    for i, (t, pos, w) in enumerate(words):
        out.append({"t": t, "pos": pos, "end": pos + len(w), "w": w.strip(",.;:!?।"), "next_t": words[i + 1][0] if i + 1 < len(words) else 1.0})
    return out


def _between(text, a, b):
    """the text between word a and word b"""
    return text[a["end"]:b["pos"]]


def _phrases(text, toks):
    """number phrases: [X सौ] [Y] (X, Y one word each), split at punctuation - returns lists of token indices with their value"""
    out, i = [], 0
    while i < len(toks):
        w = toks[i]["w"]
        if w not in NUM and w != HUNDRED:
            i += 1; continue
        idx, val = [i], 0
        if w == HUNDRED:
            val = 100
        elif i + 1 < len(toks) and toks[i + 1]["w"] == HUNDRED and not re.search(r"[,।!?:]", _between(text, toks[i], toks[i + 1])):
            val = NUM[w] * 100; idx.append(i + 1)
        else:
            out.append((idx, NUM[w])); i += 1; continue
        j = idx[-1] + 1
        if j < len(toks) and toks[j]["w"] in NUM and not re.search(r"[,।!?:]", _between(text, toks[idx[-1]], toks[j])):
            val += NUM[toks[j]["w"]]; idx.append(j)
        out.append((idx, val)); i = idx[-1] + 1
    return out


def events(text, wordmarks):
    toks = _tokens(text, wordmarks["words"])
    dur = wordmarks["dur"]
    tail = .12 / dur
    ev = []
    # the sentences (segments) of the clip, by the token's place in the text
    bounds = [m.start() for m in re.finditer("[" + END + "]", text)] + [len(text) + 1]
    seg = lambda tk: next(k for k, b in enumerate(bounds) if tk["pos"] < b)
    phrases = _phrases(text, toks)
    span = lambda idx: (round(toks[idx[0]]["t"], 4), round(min(1.0, toks[idx[-1]]["next_t"] + tail), 4))
    used = set()
    # 1. the column lines: «COL: x और y, s» (a b q) / «COL: x, y और c, s» (a b c q)
    for k in range(len(bounds)):
        st = [i for i, tk in enumerate(toks) if seg(tk) == k]
        if not st:
            continue
        first = toks[st[0]]
        if first["w"] in COLS and text[first["end"]:first["end"] + 1] == ":":
            col = COLS[first["w"]]
            ph = [p for p in phrases if p[0][0] in st]
            slots = {2: "ab", 3: "abq", 4: "abcq"}.get(len(ph))
            if slots:
                for (idx, v), s in zip(ph, slots):
                    ev.append(list(span(idx)) + ["d", col, s]); used.update(idx)
        # «COL में X, एक NEXT आगे»: X is the column's written digit, एक the carry over the next column
        if first["w"] in COLS and len(st) > 1 and toks[st[1]]["w"] == "में":
            col = COLS[first["w"]]
            ph = [p for p in phrases if p[0][0] in st and p[0][0] > st[1]]
            if ph:
                ev.append(list(span(ph[0][0])) + ["d", col, "q"]); used.update(ph[0][0])
            for idx, v in ph[1:]:
                j = idx[-1] + 1
                if v == 1 and j < len(toks) and toks[j]["w"] in COLS and COLS[toks[j]["w"]] == NEXT.get(col):
                    ev.append(list(span(idx)) + ["d", NEXT[col], "c"]); used.update(idx)
    # 2. a count of a column «तीन इकाइयाँ»: the digit with that value in that column
    for idx, v in phrases:
        if set(idx) & used:
            continue
        j = idx[-1] + 1
        if j < len(toks) and toks[j]["w"] in COLS and v < 10:
            ev.append(list(span(idx)) + ["dv", COLS[toks[j]["w"]], v]); used.update(idx)
    # 3. whole numbers
    for idx, v in phrases:
        if set(idx) & used or v < 10:
            continue
        ev.append(list(span(idx)) + ["n", v])
    # 4. the columns named
    for i, tk in enumerate(toks):
        if tk["w"] in COLS:
            ev.append([round(tk["t"], 4), round(min(1.0, tk["next_t"] + tail), 4), "col", COLS[tk["w"]]])
    ev.sort(key=lambda e: e[0])
    return ev


if __name__ == "__main__":
    import json, os, sys
    H = os.path.dirname(os.path.abspath(__file__))
    T = json.load(open(os.path.join(H, "vo_r2.json"), encoding="utf-8"))
    W = json.load(open(os.path.join(H, "vo_words_r2.json"), encoding="utf-8"))
    for k in (sys.argv[1:] or sorted(T)):
        if k not in W:
            print(k, "NO WORDS"); continue
        e = events(T[k], W[k])
        print(k, "|", T[k]); print("   ", " ".join("%s%s@%.2f" % (x[2], ":" + ",".join(map(str, x[3:])), x[0]) for x in e))
