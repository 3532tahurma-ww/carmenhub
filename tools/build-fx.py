"""sounds.json "layers" -> snd/fx/<layer>-<n>.mp3 + snd/fx.json: single hits for the scene mixer.

Run with CarmenLabs' own Python (see build-fx.ps1):
  build-fx.py <CarmenLabs folder> [--ids a,b] [--slice]
The TangoFlux model makes long raw takes (kept in <CarmenLabs>/sfx-raw), then single hits are cut out of them.
--ids: make the raw takes of these layers again; --slice: only cut again, no model.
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
    layers = json.loads((ROOT / "sounds.json").read_text("utf-8"))["layers"]
    want = set(filter(None, args.ids.split(",")))
    RAW.mkdir(exist_ok=True)
    OUT.mkdir(parents=True, exist_ok=True)
    sources, todo = {}, []
    for l in layers:
        own = sorted(f for f in (ROOT / "kayitlar" / l["id"]).glob("*") if f.suffix.lower() in AUDIO)
        if own:
            sources[l["id"]] = own
            continue
        sources[l["id"]] = []
        for p, prompt in enumerate(l["prompts"]):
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
    index = []
    for l in layers:
        hits = pick([h for f in sources[l["id"]] if f.exists() for h in cut(read(f), l)], l["count"], l)
        clips = []
        for n, h in enumerate(hits, 1):
            file = OUT / f"{l['id']}-{n}.mp3"
            write(file, h["a"] * (.89 / np.abs(h["a"]).max()))
            clips.append({"f": file.name, "v": hashlib.sha1(file.read_bytes()).hexdigest()[:8], "sec": round(len(h["a"]) / RATE, 2)})
        print(f"{l['id']}: {len(clips)}/{l['count']} hits, " + ", ".join(f"{h['tone']:.0f}Hz/{len(h['a']) / RATE:.2f}s" for h in hits))
        index.append({k: l[k] for k in ("id", "icon", "name", "beat", "vol", "on")} | {"clips": clips})
    keep = {c["f"] for l in index for c in l["clips"]}
    for f in OUT.glob("*.mp3"):  # generated files only
        if f.name not in keep:
            f.unlink()
    (ROOT / "snd" / "fx.json").write_text(json.dumps({"layers": index}, ensure_ascii=False), "utf-8")


main()
