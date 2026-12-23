"""sounds.json -> snd/<line>-<voice>.mp3 + snd/index.json, using the local CarmenLabs model.

Run with CarmenLabs' own Python (see build-sounds.ps1):
  build-sounds.py <CarmenLabs folder> [--ids a,b]   without --ids only missing or changed lines are made
"""
import argparse
import hashlib
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "snd"
TAKES = 3  # very short lines sometimes derail; the take with the median length is kept

ap = argparse.ArgumentParser()
ap.add_argument("labs")
ap.add_argument("--ids", default="")
args = ap.parse_args()
sys.path.insert(0, args.labs)

import numpy as np
import torch
import app as labs


def trim(audio):
    """Cut the silence around the voice and bring every clip to the same peak."""
    peak = np.abs(audio).max()
    loud = np.flatnonzero(np.abs(audio) > peak * 0.03)
    pad = int(labs.RATE * 0.06)
    audio = audio[max(loud[0] - pad, 0):loud[-1] + pad * 2] * (0.89 / peak)
    fade = min(int(labs.RATE * 0.03), len(audio))
    audio[-fade:] *= np.linspace(1, 0, fade)
    return audio


def make(text, voice):
    speaker = labs.model.speaker_manager.speakers[voice]
    dev = labs.state["device"]
    latent, emb = speaker["gpt_cond_latent"].to(dev), speaker["speaker_embedding"].to(dev)
    takes = []
    with torch.inference_mode():
        for _ in range(TAKES):
            wav = labs.model.inference(text, "tr", latent, emb, temperature=0.8, speed=1.0)["wav"]
            takes.append(trim(np.array(wav, dtype=np.float32).squeeze()))
    return sorted(takes, key=len)[TAKES // 2]


def main():
    cfg = json.loads((ROOT / "sounds.json").read_text("utf-8"))
    OUT.mkdir(exist_ok=True)
    index = OUT / "index.json"
    old = json.loads(index.read_text("utf-8"))["clips"] if index.exists() else {}
    want = set(filter(None, args.ids.split(",")))
    clips, todo = {}, []
    for line in (x for g in cfg["groups"] for x in g["lines"]):
        for v in cfg["voices"]:
            key = f"{line['id']}-{v['id']}"
            src = hashlib.sha1(f"{line['text']}|{v['name']}".encode()).hexdigest()[:8]
            prev = old.get(key)
            if prev and prev["src"] == src and (OUT / f"{key}.mp3").exists() and line["id"] not in want:
                clips[key] = prev
            else:
                todo.append((key, src, line["text"], v["name"]))
    if todo:
        labs.load_model()
        if labs.model is None:
            sys.exit(1)
    for n, (key, src, text, voice) in enumerate(todo, 1):
        audio = make(text, voice)
        file = OUT / f"{key}.mp3"
        pcm = (np.clip(audio, -1, 1) * 32767).astype("<i2").tobytes()
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", str(labs.RATE), "-ac", "1",
                        "-i", "-", "-b:a", "96k", str(file)], input=pcm, check=True)
        clips[key] = {"src": src, "v": hashlib.sha1(file.read_bytes()).hexdigest()[:8],
                      "sec": round(len(audio) / labs.RATE, 1)}
        print(f"{n}/{len(todo)} {key} {clips[key]['sec']}s", flush=True)
    index.write_text(json.dumps({"voices": cfg["voices"], "groups": cfg["groups"], "clips": clips},
                                ensure_ascii=False), "utf-8")
    print(f"clips: {len(clips)}")


main()
