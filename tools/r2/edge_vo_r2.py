"""MT03A01_L02_S08 round 2 (2026-12-18, the user's point 1: "Change the VOs as it feels too much AI generated, make it similar to
file2"): every line re-voiced with File2's stand-in voice and finishing (File2 tools/edge_vo.py + tools/build_vo.py, ported):
Microsoft Edge hi-IN-SwaraNeural at rate -8%, pauses inside a line pulled in to 0.40 s, x1.028, 0.28 s lead / 0.36 s tail,
-18.5 LUFS (two-pass loudnorm), Ogg/Opus 48 kHz mono 32 kbps. The .mp3 of each is kept in vo_source/edge_tts/.

The voice's own word marks (WordBoundary) are mapped through the same trims and tempo, so tools/r2/vo_words_r2.json holds
where every word starts in the FINISHED clip (a fraction of its length) - build_card_r2.py times the pages' cues from it.

    PYTHONUTF8=1 python tools/r2/edge_vo_r2.py            # every clip of vo_r2.json not on disk
    PYTHONUTF8=1 python tools/r2/edge_vo_r2.py id1 id2    # just these (re-made)
Needs: edge-tts, ffmpeg / ffprobe on PATH, internet.
"""
import asyncio, json, os, re, subprocess, sys, tempfile

import edge_tts

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(ROOT, "assets", "voiceover")
SRC = os.path.join(ROOT, "vo_source", "edge_tts")
WORDS = os.path.join(HERE, "vo_words_r2.json")
VOICE = "hi-IN-SwaraNeural"
LEAD, TAIL, TEMPO, LUFS = 0.28, 0.36, 1.028, -18.5
# File2's TIGHT: the greeting must stay under 10 s (QA checklist)
TIGHT = {"vo2_landing": {"rate": "-4%", "pause": 0.18}}


def run(a, **k):
    return subprocess.run(a, capture_output=True, text=True, encoding="utf-8", errors="replace", **k)


def dur(p):
    return float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]).stdout.strip())


def finish(src, dst, pause=0.40):
    """File2 tools/build_vo.py finish(), unchanged"""
    core = (f"silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0:"
            f"stop_periods=-1:stop_threshold=-42dB:stop_duration=0.42:stop_silence={pause:.2f},"
            f"areverse,silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.02,areverse,"
            f"atempo={TEMPO}")
    p = run(["ffmpeg", "-hide_banner", "-nostats", "-i", src, "-af", core + f",loudnorm=I={LUFS}:TP=-1.5:LRA=7:print_format=json", "-f", "null", "-"])
    m = json.loads(re.findall(r"\{[^{}]*\}", p.stderr)[-1])
    ln = (f"loudnorm=I={LUFS}:TP=-1.5:LRA=7:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
          f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    if not re.match(r"^-?\d", str(m.get("input_i", ""))):
        fd, tw = tempfile.mkstemp(suffix=".wav"); os.close(fd)
        try:
            subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", src, "-af", core, tw], check=True)
            p = run(["ffmpeg", "-hide_banner", "-nostats", "-stream_loop", "3", "-i", tw, "-af", f"loudnorm=I={LUFS}:TP=-1.5:LRA=7:print_format=json", "-f", "null", "-"])
        finally:
            os.remove(tw)
        m = json.loads(re.findall(r"\{[^{}]*\}", p.stderr)[-1])
        ln = f"volume={min(LUFS - float(m['input_i']), -1.5 - float(m['input_tp'])):.2f}dB"
    af = core + "," + ln + f",aresample=48000,adelay={int(LEAD * 1000)}:all=1,apad=pad_dur={TAIL}"
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", src, "-af", af, "-ac", "1", "-ar", "48000",
                    "-c:a", "libopus", "-b:a", "32k", "-vbr", "on", "-application", "voip", dst], check=True)


def silences(src):
    """the mp3's silences under -42 dB: the leading one and each inside pause of 0.42 s or more (what finish() trims)"""
    err = run(["ffmpeg", "-hide_banner", "-nostats", "-i", src, "-af", "silencedetect=noise=-42dB:d=0.42", "-f", "null", "-"]).stderr
    out, s0 = [], None
    for m in re.finditer(r"silence_(start|end): ([0-9.]+)", err):
        if m.group(1) == "start": s0 = float(m.group(2))
        elif s0 is not None: out.append((s0, float(m.group(2)))); s0 = None
    lead = 0.0
    try:  # the speech's first sample (finish trims everything before it)
        e2 = run(["ffmpeg", "-hide_banner", "-nostats", "-i", src, "-af", "silencedetect=noise=-42dB:d=0.01", "-f", "null", "-"]).stderr
        m = re.search(r"silence_start: ([0-9.]+)\s.*?silence_end: ([0-9.]+)", e2, re.S)
        if m and float(m.group(1)) < 0.02: lead = float(m.group(2))
    except Exception:
        pass
    return lead, [(a, b) for a, b in out if a > 0.02]


def mapper(src, pause):
    lead, sil = silences(src)
    keep = 0.42 + pause   # silenceremove keeps stop_duration + stop_silence of a long pause (measured on the clips)
    def f(t):
        cut = 0.0
        for a, b in sil:
            if b <= t: cut += max(0.0, (b - a) - keep)
            elif a < t: cut += max(0.0, (t - a) - keep)
        return LEAD + max(0.0, t - lead - cut) / TEMPO
    return f


async def one(cid, text, sem, store):
    async with sem:
        os.makedirs(SRC, exist_ok=True)
        mp3 = os.path.join(SRC, cid + ".mp3"); t = TIGHT.get(cid, {})
        words = []
        for attempt in range(4):
            try:
                words = []
                c = edge_tts.Communicate(text, VOICE, rate=t.get("rate", "-8%"), boundary="WordBoundary")
                with open(mp3, "wb") as fh:
                    async for ch in c.stream():
                        if ch["type"] == "audio": fh.write(ch["data"])
                        elif ch["type"] == "WordBoundary": words.append((ch["offset"] / 1e7, ch["text"]))
                if os.path.getsize(mp3) > 2000: break
            except Exception as e:
                print("retry", cid, e, flush=True); await asyncio.sleep(2 + attempt * 3)
        else:
            raise RuntimeError("no audio for " + cid)
    loop = asyncio.get_running_loop()
    dst = os.path.join(OUT, cid + ".ogg"); pause = t.get("pause", 0.40)
    await loop.run_in_executor(None, finish, mp3, dst, pause)
    f = await loop.run_in_executor(None, mapper, mp3, pause)
    D = await loop.run_in_executor(None, dur, dst)
    pos, W = 0, []
    for t0, w in words:
        i = text.find(w, pos)
        if i < 0: i = pos
        W.append([round(min(.999, f(t0) / D), 4), i, w]); pos = i + len(w)
    store[cid] = {"dur": round(D, 3), "words": W}
    print("ok %-26s %5.2fs  %d words" % (cid, D, len(W)), flush=True)


async def main(args):
    script = json.load(open(os.path.join(HERE, "vo_r2.json"), encoding="utf-8"))
    store = json.load(open(WORDS, encoding="utf-8")) if os.path.exists(WORDS) else {}
    todo = {k: v for k, v in script.items() if (k in args) or (not args and (not os.path.exists(os.path.join(OUT, k + ".ogg")) or k not in store))}
    sem = asyncio.Semaphore(4)
    res = await asyncio.gather(*[one(k, v, sem, store) for k, v in todo.items()], return_exceptions=True)
    bad = [k for k, r in zip(todo, res) if isinstance(r, Exception)]
    for k, r in zip(todo, res):
        if isinstance(r, Exception): print("FAILED", k, r, flush=True)
    json.dump(dict(sorted(store.items())), open(WORDS, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    print(f"edge VO r2: {len(todo) - len(bad)} made, {len(bad)} failed")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    asyncio.run(main(sys.argv[1:]))
