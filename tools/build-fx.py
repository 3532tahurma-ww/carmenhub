"""sounds.json "fx" sets -> snd/fx/[<set>-]<layer>-<n>.mp3 + snd/fx.json for the scene mixer.

Run with CarmenLabs' own Python (see build-fx.ps1):
  build-fx.py <CarmenLabs folder> [--set 2] [--ids a,b] [--slice]
The TangoFlux model makes long raw takes (kept in <CarmenLabs>/sfx-raw), then single hits are cut out of them.
Layer "kind": hit (default) = loose single hits; run = the hits of one passage in their own order, tails kept;
bed = unbroken passages of a few seconds. For run and bed a CLAP model (<CarmenLabs>/sfx-judge) picks the passages.
--set: only this set, the others stay as they are (default: the last one).
--ids with a "src" set: cut only these layers, the others stay.
--ids: make the raw takes of these layers again; --slice: only cut again, no model.
A set with "src" has no prompts: it is cut from the real recordings in <CarmenLabs>/<src>/<layer>/ (list: snd/KAYNAKLAR.md).
Own recordings win over the model: put audio files in kayitlar/<layer>/.
"""
import argparse
import hashlib
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "snd" / "fx"
RATE = 44100
STEPS, GUIDANCE = 40, 4.5
AUDIO = {".wav", ".mp3", ".m4a", ".ogg", ".aac", ".flac", ".opus"}

ap = argparse.ArgumentParser()
ap.add_argument("labs", type=Path)
ap.add_argument("--ids", default="")
ap.add_argument("--set", default="")
ap.add_argument("--slice", action="store_true")
args = ap.parse_args()
RAW = args.labs / "sfx-raw"


class Model:
    """TangoFlux inference in half precision; the text encoder stays on the CPU (4 GB cards)."""

    def __init__(self):
        sys.path.insert(0, str(args.labs / "sfx-libs"))
        import torch
        from diffusers import AutoencoderOobleck, FlowMatchEulerDiscreteScheduler, FluxTransformer2DModel
        from huggingface_hub import snapshot_download
        from safetensors.torch import load_file
        from transformers import AutoConfig, T5EncoderModel, T5TokenizerFast
        self.torch = torch
        path = args.labs / "sfx-model"
        if not (path / "tangoflux.safetensors").exists():
            path = Path(snapshot_download("declare-lab/TangoFlux", allow_patterns=["*.json", "*.safetensors"]))
        cfg = json.loads((path / "config.json").read_text("utf-8"))
        weights = load_file(str(path / "tangoflux.safetensors"))
        part = lambda p: {k[len(p):]: v for k, v in weights.items() if k.startswith(p)}
        t5 = str(path / "t5") if (path / "t5").exists() else cfg["text_encoder_name"]
        self.tok = T5TokenizerFast.from_pretrained(t5)
        self.text = T5EncoderModel(AutoConfig.from_pretrained(t5))
        missing = self.text.load_state_dict(part("text_encoder."), strict=False).missing_keys
        assert set(missing) <= {"encoder.embed_tokens.weight"}, missing
        self.text.tie_weights()
        self.text.eval()
        self.fc = part("fc.0.")
        self.dur = part("duration_emebdder.time_positional_embedding.")
        self.flux = FluxTransformer2DModel(
            in_channels=cfg["in_channels"], num_layers=cfg["num_layers"], num_single_layers=cfg["num_single_layers"],
            attention_head_dim=cfg["attention_head_dim"], num_attention_heads=cfg["num_attention_heads"],
            joint_attention_dim=cfg["joint_attention_dim"], pooled_projection_dim=self.text.config.d_model,
            guidance_embeds=False)
        self.flux.load_state_dict(part("transformer."))
        self.flux.to("cuda", torch.bfloat16).eval()
        self.vae = AutoencoderOobleck()
        self.vae.load_state_dict(load_file(str(path / "vae.safetensors")))
        self.vae.to("cuda", torch.float16).eval()
        self.seq, self.max = cfg["audio_seq_len"], cfg["max_duration"]
        self.sched = FlowMatchEulerDiscreteScheduler(num_train_timesteps=1000)

    def encode(self, prompt):
        torch, F = self.torch, self.torch.nn.functional
        a = self.tok([prompt], return_tensors="pt")
        b = self.tok([""], max_length=a.input_ids.shape[1], padding="max_length", return_tensors="pt")
        ids, mask = torch.cat([b.input_ids, a.input_ids]), torch.cat([b.attention_mask, a.attention_mask])
        h = self.text(input_ids=ids, attention_mask=mask)[0]
        m = mask.unsqueeze(-1).float()
        pooled = F.relu(F.linear((h * m).sum(1) / m.sum(1), self.fc["weight"], self.fc["bias"]))
        return h, pooled

    def seconds(self, sec):
        torch = self.torch
        t = torch.tensor([[sec / self.max]])
        f = t * self.dur["0.weights"][None] * 2 * torch.pi
        x = torch.cat([t, f.sin(), f.cos()], -1)
        return torch.nn.functional.linear(x, self.dur["1.weight"], self.dur["1.bias"]).view(1, 1, -1)

    def make(self, prompt, sec, seed):
        torch = self.torch
        with torch.inference_mode():
            h, pooled = self.encode(prompt)
            h = torch.cat([h, self.seconds(sec).repeat(2, 1, 1)], 1).to("cuda", torch.bfloat16)
            pooled = pooled.to("cuda", torch.bfloat16)
            self.sched.set_timesteps(sigmas=np.linspace(1.0, 1 / STEPS, STEPS), device="cuda")
            x = torch.randn(1, self.seq, 64, generator=torch.Generator().manual_seed(seed)).to("cuda")
            txt = torch.zeros(h.shape[1], 3, device="cuda")
            img = torch.arange(self.seq, device="cuda").float().unsqueeze(-1).repeat(1, 3)
            for t in self.sched.timesteps:
                out = self.flux(hidden_states=torch.cat([x] * 2).to(torch.bfloat16),
                                timestep=(t / 1000).reshape(1).to("cuda", torch.bfloat16).repeat(2), guidance=None,
                                pooled_projections=pooled, encoder_hidden_states=h, txt_ids=txt, img_ids=img,
                                return_dict=False)[0].float()
                un, co = out.chunk(2)
                x = self.sched.step(un + GUIDANCE * (co - un), t, x).prev_sample
            keep = min(int(sec * RATE / 2048) + 8, self.seq)
            wav = self.vae.decode(x[:, :keep].transpose(2, 1).to(torch.float16)).sample[0].float().cpu().numpy()
        return wav.mean(0)[:int(sec * RATE)]


def read(file):
    pcm = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(file), "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(pcm, np.float32)


def write(file, audio):
    pcm = (np.clip(audio, -1, 1) * 32767).astype("<i2").tobytes()
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", str(RATE), "-ac", "1", "-i", "-",
                    *([] if file.suffix == ".wav" else ["-b:a", "112k"]), str(file)], input=pcm, check=True)


def cut(audio, layer):
    """Single hits: each starts at a sudden rise and ends where it has died away or the next one begins."""
    from scipy.signal import butter, sosfiltfilt
    audio = sosfiltfilt(butter(4, layer.get("low", 60), "hp", fs=RATE, output="sos"), audio)
    hop = RATE // 200  # 5 ms
    env = np.sqrt(np.convolve(audio ** 2, np.ones(hop * 2) / (hop * 2), "same")[::hop] + 1e-12)
    floor, top = np.percentile(env, 15), np.percentile(env, 99.5)
    gap, longest = int(layer["gap"] * 200), int(layer["max"] * 200)
    starts, last = [], -gap
    for i in range(3, len(env) - 4):
        before, peak = env[max(i - 12, 0):i].min(), env[i:i + 6].max()
        if i - last >= gap and peak > top * 0.3 and peak > before * layer.get("rise", 3) and env[i] > before * 1.5:
            starts.append(i)
            last = i
    hits = []
    for n, i in enumerate(starts):
        end = min(i + longest, starts[n + 1] - 2 if n + 1 < len(starts) else len(env))
        peak = env[i:end].max() if end > i else 0
        quiet = np.flatnonzero(env[i:end] < max(peak * 0.04, floor * 1.2))
        quiet = quiet[quiet > np.argmax(env[i:end])] if len(quiet) else quiet
        if len(quiet):
            end = i + int(quiet[0]) + 2
        if (end - i) / 200 < layer["min"]:
            continue
        a = audio[max(i * hop - int(RATE * .008), 0):end * hop].astype(np.float32).copy()
        tail = env[max(end - 4, i):end].mean() / peak  # how much is still sounding at the cut
        head, fade = int(RATE * .003), int(len(a) * .35)
        a[:head] *= np.linspace(0, 1, head)
        a[-fade:] *= np.cos(np.linspace(0, np.pi / 2, fade)) ** 2
        spec = np.abs(np.fft.rfft(a)) ** 2
        tone = (spec * np.fft.rfftfreq(len(a), 1 / RATE)).sum() / spec.sum()
        rise = int(np.argmax(env[i:end])) * 5  # ms to the loudest point
        hits.append({"a": a, "rise": rise, "tail": tail, "clean": peak / (env[max(i - 8, 0):max(i - 1, 1)].mean() + 1e-9), "tone": tone})
    return hits


class Judge:
    """How much a passage sounds like the layer, minus how much it sounds like noise or a machine."""
    BAD = ["white noise and static hiss", "synthetic digital glitch sound", "music", "a person talking", "water running"]

    def __init__(self):
        import torch
        from transformers import ClapModel, ClapProcessor
        self.torch = torch
        path = str(args.labs / "sfx-judge")
        self.proc, self.net = ClapProcessor.from_pretrained(path), ClapModel.from_pretrained(path).eval().to("cuda" if torch.cuda.is_available() else "cpu")

    def score(self, parts, text):
        import librosa
        a = [librosa.resample(p, orig_sr=RATE, target_sr=48000) for p in parts]
        with self.torch.inference_mode():
            ta = self.proc(text=[text] + self.BAD, return_tensors="pt", padding=True).to(self.net.device)
            t = self.net.get_text_features(**ta)
            v = self.torch.cat([self.net.get_audio_features(**self.proc(audios=a[i:i + 8], sampling_rate=48000, return_tensors="pt").to(self.net.device))
                                for i in range(0, len(a), 8)])
            s = self.torch.nn.functional.normalize(v, dim=-1) @ self.torch.nn.functional.normalize(t, dim=-1).T
        return (s[:, 0] - .5 * s[:, 1:].max(1).values).tolist()


def smooth(audio, layer):
    from scipy.signal import butter, sosfiltfilt
    audio = sosfiltfilt(butter(2, layer.get("low", 60), "hp", fs=RATE, output="sos"), audio)
    return sosfiltfilt(butter(1, 11000, "lp", fs=RATE, output="sos"), audio).astype(np.float32)


def passages(files, layer, judge, sec=4.0):
    """The best windows over all raw takes, at most two from one take."""
    wins = []
    for f in files:
        a = smooth(read(f), layer)
        loud = np.flatnonzero(np.abs(a) > np.abs(a).max() * .02)  # no silence around it
        a = a[max(loud[0] - int(RATE * .02), 0):loud[-1] + int(RATE * .05)]
        for s in np.arange(0, max(len(a) / RATE - sec, 0) + .01, 1.0):  # a shorter recording is one window
            w = a[int(s * RATE):int((s + sec) * RATE)]
            if np.sqrt((w ** 2).mean()) > .01 * max(np.abs(a).max(), 1e-6):
                wins.append({"f": f, "s": s, "a": w / max(np.abs(w).max(), 1e-6)})
    for w, s in zip(wins, judge.score([w["a"] for w in wins], layer["judge"])):
        w["score"] = s
    wins.sort(key=lambda w: -w["score"])
    out = []
    for w in wins:
        same = [o for o in out if o["f"] == w["f"]]
        if len(same) < layer.get("each", 2) and all(abs(o["s"] - w["s"]) >= sec for o in same):
            if layer["kind"] == "run":
                w["hits"] = follow(w["a"], layer)
                if len(w["hits"]) < layer.get("least", 5):
                    continue
            out.append(w)
        if len(out) == layer["count"]:
            break
    return out


def follow(audio, layer):
    """Every hit of a passage in order, each with its tail up to just past the next hit."""
    hop = RATE // 200
    env = np.sqrt(np.convolve(audio ** 2, np.ones(hop * 2) / (hop * 2), "same")[::hop] + 1e-12)
    top, starts, last = np.percentile(env, 99), [], -999
    for i in range(3, len(env) - 4):
        before, peak = env[max(i - 12, 0):i].min(), env[i:i + 6].max()
        if i - last >= layer["gap"] * 200 and peak > top * .25 and peak > before * 3 and env[i] > before * 1.5:
            starts.append(i)
            last = i
    out = []
    for n, i in enumerate(starts):
        end = min(starts[n + 1] * hop if n + 1 < len(starts) else len(audio), i * hop + int(layer["max"] * RATE))
        a = audio[max(i * hop - int(RATE * .008), 0):end - int(RATE * .01)].copy()
        if len(a) < layer["min"] * RATE:
            continue
        head, fade = int(RATE * .003), int(min(len(a) * .4, RATE * .12))
        a[:head] *= np.linspace(0, 1, head)
        a[-fade:] *= np.cos(np.linspace(0, np.pi / 2, fade)) ** 2
        out.append(a)
    return out


def pick(hits, n, layer):
    """Keep what fits the layer ("tone": Hz range, "snap": longest attack in ms), then prefer the clean ones."""
    lo, hi = layer.get("tone", (0, RATE))
    hits = [h for h in hits if lo <= h["tone"] <= hi and h["rise"] <= layer.get("snap", 9999)]
    if len(hits) > n and "tone" not in layer:
        tone = np.log([h["tone"] for h in hits])
        far = np.abs(tone - np.median(tone))
        hits = [h for h, d in zip(hits, far) if d <= np.quantile(far, .8)]
    hits.sort(key=lambda h: h["tail"] - .1 * np.log(h["clean"]))
    return hits[:n]


def main():
    cfg = json.loads((ROOT / "sounds.json").read_text("utf-8"))["fx"]
    current = next(s for s in cfg if s["id"] == args.set) if args.set else cfg[-1]
    layers, name = current["layers"], "" if current["id"] == "1" else current["id"] + "-"
    want = set(filter(None, args.ids.split(",")))
    RAW.mkdir(exist_ok=True)
    OUT.mkdir(parents=True, exist_ok=True)
    sources, todo = {}, []
    for l in layers:
        own = sorted(f for f in ((args.labs / current["src"] if "src" in current else ROOT / "kayitlar") / l["id"]).glob("*") if f.suffix.lower() in AUDIO)
        if own or "src" in current:
            sources[l["id"]] = own
            continue
        sources[l["id"]] = []
        for prompt in l["prompts"]:
            for s in range(l.get("takes", 2)):
                key = hashlib.sha1(f"{prompt}|{l['sec']}".encode()).hexdigest()[:8]
                f = RAW / f"{l['id']}-{key}-{s}.wav"
                sources[l["id"]].append(f)
                if not f.exists() or l["id"] in want:
                    todo.append((f, prompt, l["sec"], int(key, 16) % 100000 + s + (1000 if l["id"] in want and f.exists() else 0)))
    if todo and not args.slice:
        model = Model()
        for n, (f, prompt, sec, seed) in enumerate(todo, 1):
            a = model.make(prompt, sec, seed)
            write(f, a * (.89 / max(np.abs(a).max(), 1e-6)))
            print(f"raw {n}/{len(todo)} {f.name}", flush=True)
        model.torch.cuda.empty_cache()
        del model
    judge = Judge() if any(l.get("kind", "hit") != "hit" for l in layers) else None
    index, used = [], []
    out = ROOT / "snd" / "fx.json"
    old = {s["id"]: s for s in json.loads(out.read_text("utf-8"))["sets"]} if out.exists() else {}
    stay = {x["id"]: x for x in old.get(current["id"], {}).get("layers", [])} if want and "src" in current else {}
    book = args.labs / current.get("src", "-") / "info.json"
    title = {k: v["title"].strip(" .") for k, v in json.loads(book.read_text("utf-8")).items()} if book.exists() else {}
    label = lambda w: {"n": title[w["f"].stem]} if w["f"].stem in title else {}  # the name in the try-out panel
    for l in layers:
        if l["id"] in stay and l["id"] not in want:
            index.append(stay[l["id"]])
            continue
        files = [f for f in sources[l["id"]] if f.exists()]
        if l.get("kind", "hit") == "hit":
            hits = pick([h for f in files for h in cut(read(f), l)], l["count"], l)
            parts = [(h["a"] * (.89 / np.abs(h["a"]).max()), {}) for h in hits]
            print(f"{l['id']}: {len(parts)}/{l['count']} hits")
        else:
            best = passages(files, l, judge)
            used += [(l["name"], w["f"].stem) for w in best]
            print(f"{l['id']}: " + ", ".join(f"{w['f'].stem.split('-', 1)[-1]}@{w['s']:.0f}s {w['score']:.2f}" for w in best))
            if l["kind"] == "run":  # softer hits stay softer, but not lost; the faintest are left out
                top = lambda h: np.abs(h).max()
                parts = [(h * (.89 / top(h)) * (top(h) / max(map(top, w["hits"]))) ** .4, {"r": n} | label(w))
                         for n, w in enumerate(best) for h in w["hits"] if top(h) >= .15 * max(map(top, w["hits"]))]
            else:
                parts = [(w["a"] * (.1 / max(np.sqrt((w["a"] ** 2).mean()), .1 / .89)), label(w)) for w in best]
        clips = []
        for n, (a, extra) in enumerate(parts, 1):
            file = OUT / f"{name}{l['id']}-{n}.mp3"
            write(file, a)
            clips.append({"f": file.name, "v": hashlib.sha1(file.read_bytes()).hexdigest()[:8], "sec": round(len(a) / RATE, 2)} | extra)
        index.append({k: l[k] for k in ("id", "icon", "name", "beat", "vol", "on", "kind", "swell", "rest", "pause") if k in l} | {"clips": clips})
    if "src" in current:
        info = json.loads((args.labs / current["src"] / "info.json").read_text("utf-8"))
        lines = [f"| {n} | {info[i]['title']} | https://freesound.org/s/{i}/ | {info[i]['from']} |" for n, i in dict.fromkeys(used) if i in info]
        book = ROOT / "snd" / "KAYNAKLAR.md"
        if stay and book.exists():
            made = {f"| {l['name']} |" for l in layers if l["id"] in want}
            lines = [x for x in book.read_text("utf-8").splitlines() if "freesound.org/s/" in x and not any(x.startswith(m) for m in made)] + lines
        book.write_text(f"# {current['name']}: kaynak kayıtlar\n\nHepsi CC0 1.0 (kamu malı; atıf gerekmez).\n\n"
            "| Katman | Kayıt | Sayfa | Veri seti |\n|---|---|---|---|\n" + "\n".join(lines) + "\n", "utf-8")
    old[current["id"]] = {"id": current["id"], "name": current["name"], "room": current.get("room", 0), "layers": index}
    sets = [old[s["id"]] for s in cfg if s["id"] in old]
    keep = {c["f"] for s in sets for l in s["layers"] for c in l["clips"]}
    for f in OUT.glob("*.mp3"):  # generated files only
        if f.name not in keep:
            f.unlink()
    out.write_text(json.dumps({"sets": sets}, ensure_ascii=False), "utf-8")


main()
