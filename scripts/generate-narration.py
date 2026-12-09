#!/usr/bin/env python3
"""Build original American Day recorded speech with local Kokoro ONNX on CPU.

Models, dependencies and lossless cache stay outside the repository. Only compressed
MP3s and their text-bound manifest belong in dist/audio. See docs/narration.md.
"""
from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import importlib.metadata
import json
import re
import shutil
import subprocess
import tempfile
import time
import unicodedata
from pathlib import Path

MODEL_SHA = 'beb0d1848dee9a49da392cc3df26958d46cfa35d321edf434f52949153f0df3a'
VOICES_SHA = 'bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d'
VOICE_RECIPES = {
    'Narrator': {'am_michael': 1.0},
    'Max': {'am_puck': 1.0},
    'Matt': {'am_fenrir': 1.0},
    'Garrett': {'am_michael': 0.7, 'am_fenrir': 0.3},
    'Jonny': {'am_puck': 0.65, 'am_fenrir': 0.35},
}

def normalized(value):
    return re.sub(r'\s+', ' ', str(value)).strip()

def digest(value):
    return hashlib.sha256(json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(',', ':')).encode()).hexdigest()

def slug(value):
    return re.sub(r'[^a-z0-9]+', '-', value.lower()).strip('-')[:66] or 'clip'

def sentence(value):
    value = normalized(value)
    return value if value.endswith(('.', '!', '?', '…')) else value + '.'

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--project', type=Path, default=Path(__file__).resolve().parents[1])
    parser.add_argument('--model-dir', type=Path, required=True)
    parser.add_argument('--cache-dir', type=Path, required=True)
    parser.add_argument('--threads', type=int, default=4)
    parser.add_argument('--phonemizer', choices=['misaki', 'espeak'], default='misaki')
    parser.add_argument('--skip-replies', action='store_true')
    parser.add_argument('--plan-only', action='store_true')
    args = parser.parse_args()
    project = args.project.resolve()
    output = project / 'dist/audio'
    cache = args.cache_dir.resolve()
    if cache.is_relative_to(project):
        raise SystemExit('Keep the WAV cache outside the source repository.')
    if args.model_dir.resolve().is_relative_to(project):
        raise SystemExit('Keep the model weights outside the source repository.')
    source_script = """const s = await import(process.argv[1]); const words=[...new Map([...(s.GLOSSARY||s.WORDS||[]),...s.SCENES.map(x=>x.word)].filter(Boolean).map(x=>[x.term,x])).values()]; console.log(JSON.stringify({scenes:s.SCENES, variants:s.CLUB_VARIANTS||{}, words}));"""
    source = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', source_script, (project / 'src/story.js').as_uri()], text=True))
    scenes = list(source['scenes'])
    base = next((item for item in scenes if item['id'] == 'afterschool'), None)
    for name, variant in source['variants'].items():
        if base is None: raise SystemExit('Variants require an afterschool base scene.')
        effective = {**base, **variant}
        effective['narrationKey'] = variant.get('narrationKey') or {'sports':'club-sport','art':'club-art','games':'club-games'}[name]
        scenes.append(effective)
    tasks = []
    lookup = {'scenes': {}, 'words': {}}
    used_keys = set()
    for scene in scenes:
        key = scene.get('narrationKey') or scene['id']
        if key in used_keys: raise SystemExit(f'Duplicate narration key: {key}')
        used_keys.add(key)
        character = scene.get('character') or {'name': 'Narrator', 'line': scene.get('subtitle', '')}
        # Graham is Matt's dog. His actions are described, never performed as a
        # talking human. Other descriptive/non-cast lines use the narrator too.
        speaker = 'Narrator' if character['name'] == 'Graham' else character['name']
        if speaker not in VOICE_RECIPES: raise SystemExit(f'Unexpected cast member {speaker!r}. Wait for the frozen cast rewrite.')
        description = sentence(scene['title']) + ' ' + normalized(scene['description'])
        dialogue = normalized(character['line'])
        option_labels = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight']
        choices = 'What do you do? ' + ' '.join(f"Option {option_labels[i] if i < len(option_labels) else i+1}. {sentence(choice['label'])} {sentence(choice['requiresHint']) if choice.get('requires') and choice.get('requiresHint') else ''}" for i, choice in enumerate(scene.get('choices', [])))
        if not scene.get('choices'): choices = 'This is one version of your Friday. Open your route to explore another possibility.'
        whole_scene = [('Narrator', description), (speaker, dialogue)]
        if scene.get('chat'):
            whole_scene.append(('Narrator', 'You check the group chat. Here are the latest messages.'))
            for message in scene['chat']:
                name = message['name']
                if name not in VOICE_RECIPES and name not in ['You', 'Graham']:
                    raise SystemExit(f'Unexpected chat speaker: {name!r}')
                whole_scene.append(('Narrator', f'A message from {name}.' if name != 'Graham' else 'An update about Graham.'))
                whole_scene.append((name if name in VOICE_RECIPES else 'Narrator', normalized(message['text'])))
        whole_scene.append(('Narrator', choices))
        parts = {
            'scene': whole_scene,
            'dialogue': [(speaker, dialogue)],
            'choices': [('Narrator', choices)],
        }
        lookup['scenes'][key] = {'character': speaker, 'replies': {}}
        for kind, segments in parts.items():
            tasks.append({'key': key, 'kind': kind, 'segments': segments})
        if not args.skip_replies:
            for choice in scene.get('choices', []):
                tasks.append({'key': key, 'kind': 'reply', 'choice': choice['id'], 'segments': [('Narrator', normalized(choice['reply']))]})
    for word in source['words']:
        term = unicodedata.normalize('NFKC', word['term']).replace('’', "'").replace('‘', "'").strip().lower()
        spoken = sentence(word['term']) + ' ' + sentence(word['meaning']) + ' For example. ' + sentence(word['example'])
        tasks.append({'key': term, 'kind': 'word', 'segments': [('Narrator', spoken)]})
    source_fingerprint = digest(tasks)
    counts = {kind: sum(task['kind'] == kind for task in tasks) for kind in ['scene', 'dialogue', 'choices', 'reply', 'word']}
    print(json.dumps({'planned': counts, 'source_sha256': source_fingerprint}), flush=True)
    if args.plan_only: return
    output.mkdir(parents=True, exist_ok=True)
    cache.mkdir(parents=True, exist_ok=True)
    for filename, expected in [('kokoro-v1.0.onnx', MODEL_SHA), ('voices-v1.0.bin', VOICES_SHA)]:
        file = args.model_dir / filename
        with file.open('rb') as handle: actual = hashlib.file_digest(handle, 'sha256').hexdigest()
        if actual != expected: raise SystemExit(f'Model checksum mismatch: {filename}')
    if not shutil.which('ffmpeg'): raise SystemExit('ffmpeg is required to encode the recordings.')
    import numpy as np
    import onnxruntime as rt
    import soundfile as sf
    from kokoro_onnx import Kokoro
    settings = rt.SessionOptions()
    settings.intra_op_num_threads = max(1, args.threads)
    settings.inter_op_num_threads = 1
    session = rt.InferenceSession(str(args.model_dir / 'kokoro-v1.0.onnx'), sess_options=settings, providers=['CPUExecutionProvider'])
    engine = Kokoro.from_session(session, str(args.model_dir / 'voices-v1.0.bin'))
    g2p = None
    if args.phonemizer == 'misaki':
        from misaki import en, espeak
        g2p = en.G2P(trf=False, british=False, fallback=espeak.EspeakFallback(british=False))
    generator = {
        'engine': 'kokoro-onnx', 'engine_version': importlib.metadata.version('kokoro-onnx'),
        'model': 'Kokoro-82M v1.0 full precision', 'model_sha256': MODEL_SHA,
        'voices_sha256': VOICES_SHA, 'phonemizer': args.phonemizer,
        'phonemizer_version': importlib.metadata.version('misaki') if g2p else importlib.metadata.version('phonemizer'),
        'speed': 1.0, 'language': 'en-us', 'sample_rate': 24000,
        'sentence_pause': 0.28, 'clause_pause': 0.1,
        'encoding': 'MP3 mono 96 kbps', 'loudness': '-18 LUFS, -2 dBTP limit',
    }
    voices = {}
    for name, recipe in VOICE_RECIPES.items():
        voices[name] = sum(engine.get_voice_style(voice) * weight for voice, weight in recipe.items()).astype(np.float32)
    audio_stats = []
    referenced = set()
    started = time.monotonic()
    def segment(voice, text):
        fingerprint = digest({'text': text, 'voice': VOICE_RECIPES[voice], 'generator': generator})
        path = cache / f'{fingerprint}.wav'
        if path.exists():
            samples, sample_rate = sf.read(path, dtype='float32')
        else:
            phonemes = g2p(text)[0] if g2p else text
            if not phonemes or '❓' in phonemes: raise RuntimeError(f'Unresolved pronunciation in: {text}')
            samples, sample_rate = engine.create(phonemes, voice=voices[voice], speed=1.0, lang='en-us', is_phonemes=bool(g2p), sentence_pause=.28, clause_pause=.1)
            if sample_rate != 24000 or not np.isfinite(samples).all() or len(samples) < 2400:
                raise RuntimeError(f'Invalid synthesized segment: {text}')
            sf.write(path, samples, sample_rate, subtype='FLOAT')
        return samples, sample_rate
    for index, task in enumerate(tasks, 1):
        fingerprint = digest({'segments': task['segments'], 'generator': generator, 'voices': [VOICE_RECIPES[name] for name, _ in task['segments']], 'gap_seconds': .45})
        suffix = f"-{task['choice']}" if task.get('choice') else ''
        filename = f"{task['kind']}-{slug(task['key'])}{suffix}-{fingerprint[:12]}.mp3"
        path = output / filename
        referenced.add(filename)
        if not path.exists():
            segments = []
            for offset, (name, text) in enumerate(task['segments']):
                if offset: segments.append(np.zeros(int(.45 * 24000), dtype=np.float32))
                samples, sr = segment(name, text)
                segments.append(samples)
            samples = np.concatenate(segments)
            with tempfile.TemporaryDirectory(prefix='american-day-audio-', dir=cache) as temp:
                wave = Path(temp) / 'voice.wav'
                sf.write(wave, samples, 24000, subtype='FLOAT')
                subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', str(wave), '-af', 'loudnorm=I=-18:TP=-2:LRA=11', '-ar', '24000', '-ac', '1', '-codec:a', 'libmp3lame', '-b:a', '96k', str(path)], check=True)
        probe = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration,size', '-of', 'json', str(path)], text=True))['format']
        seconds = float(probe['duration'])
        if seconds < .2 or seconds > 180: raise RuntimeError(f'Unexpected clip duration: {filename}: {seconds}s')
        url = '/audio/' + filename
        record = {'url': url, 'seconds': round(seconds, 3), 'bytes': int(probe['size']), 'text_sha256': digest(task['segments']), 'fingerprint': fingerprint}
        audio_stats.append({'key': task['key'], 'kind': task['kind'], **record})
        if task['kind'] == 'word': lookup['words'][task['key']] = url
        elif task['kind'] == 'reply': lookup['scenes'][task['key']]['replies'][task['choice']] = url
        else:
            lookup['scenes'][task['key']][task['kind']] = url
            lookup['scenes'][task['key']][task['kind'] + 'Seconds'] = round(seconds, 3)
        print(json.dumps({'clip': index, 'of': len(tasks), 'key': task['key'], 'kind': task['kind'], 'seconds': round(seconds, 2)}), flush=True)
    manifest = {
        'version': 1, 'generated_at': dt.datetime.now(dt.timezone.utc).isoformat(),
        'source_sha256': source_fingerprint, 'generator': generator,
        'voices': VOICE_RECIPES, 'synthetic_voices': True, 'voice_cloning': False,
        'scene_contents': ['title', 'description', 'character.line', 'group chat names and messages', 'choice labels and prerequisite hints'],
        **lookup, 'clips': audio_stats,
        'summary': {**counts, 'total_clips': len(tasks), 'total_seconds': round(sum(item['seconds'] for item in audio_stats), 3), 'total_bytes': sum(item['bytes'] for item in audio_stats)},
    }
    temporary = output / 'manifest.json.tmp'
    temporary.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + '\n')
    temporary.replace(output / 'manifest.json')
    for old in output.glob('*.mp3'):
        if old.name.startswith(('scene-', 'dialogue-', 'choices-', 'reply-', 'word-')) and old.name not in referenced: old.unlink()
    print(json.dumps({'complete': manifest['summary'], 'generation_seconds': round(time.monotonic() - started, 2)}), flush=True)

if __name__ == '__main__':
    main()
