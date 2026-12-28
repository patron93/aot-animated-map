#!/usr/bin/env python3
"""Собирает audio/music-calm.mp3 и audio/music-battle.mp3: музыка своя, ноты ниже, звучат записи настоящих инструментов VSCO 2 CE (CC0).

Запуск: python3 tools/music.py <папка с VSCO-2-CE> [<вторая часть>]. Нужны numpy и ffmpeg.
"""
import glob, os, re, subprocess, sys, wave
import numpy as np

SR = 44100
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
NAMES = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def midi(name):
    m = re.fullmatch(r'([A-G])(#?)(-?\d)', name)
    return 12 * (int(m[3]) + 1) + NAMES[m[1]] + bool(m[2])


def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ar', str(SR), '-ac', '2', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
    loud = np.flatnonzero(np.abs(a).max(1) > np.abs(a).max() * .03)
    return a[max(0, loud[0] - 200):]


def pitch(a):
    """Высота записи в номерах MIDI: по автокорреляции середины начала."""
    x = a[int(SR * .15):int(SR * .65)].mean(1)
    x = x - x.mean()
    f = np.fft.rfft(x, 1 << 17)
    r = np.fft.irfft(f * np.conj(f))[:SR // 25]
    lo = SR // 2000
    dip = lo + np.argmax(r[lo:] < 0)
    top = r[dip:].max()
    lag = dip + np.argmax(r[dip:] > top * .9)
    lag += np.argmax(r[lag:lag + max(2, lag // 20)])
    return 69 + 12 * np.log2(SR / lag / 440)


def instrument(folders, pattern, pick=None):
    files = sorted(p for d in folders for p in glob.glob(os.path.join(d, pattern)) if not pick or re.search(pick, os.path.basename(p)))
    if not files:
        raise SystemExit('нет записей: ' + pattern)
    bank = [(load(p), os.path.basename(p)) for p in files]
    named = [(re.search(r'_([A-G]#?\d)[_.]', n), a) for a, n in bank]
    if all(re.search(r'_\d{3}\.wav$', n) for _, n in bank):          # пианино: номер клавиши в имени, снизу вверх через две ноты
        return [(21 + 2 * int(n[-7:-4]), a) for a, n in bank]
    heard = [pitch(a) for a, _ in bank]
    if all(m for m, _ in named):                                   # ноты в именах верны, но октавы у наборов считаются по-разному
        shift = 12 * round(float(np.median([h - midi(m[1]) for h, (m, _) in zip(heard, named)])) / 12)
        return [(midi(m[1]) + shift, a) for m, a in named]
    return [(h, a) for h, (a, _) in zip(heard, bank)]


def note(out, bank, start, length, key, gain, attack=.02, release=.3, pan=0.):
    """Кладёт ноту в кольцевой буфер: хвост в конце переходит в начало, поэтому петля без шва."""
    root, a = min(bank, key=lambda s: abs(s[0] - key))
    step = 2 ** ((key - root) / 12)
    n = min(int((length + release) * SR), int((len(a) - 1) / step))
    pos = np.arange(n) * step
    y = np.stack([np.interp(pos, np.arange(len(a)), a[:, c]) for c in (0, 1)], 1)
    peak = np.abs(a[:SR]).max() or 1
    env = np.minimum(1, np.arange(n) / max(1, attack * SR)) * np.clip((n - np.arange(n)) / (release * SR), 0, 1)
    y *= (env * gain / peak)[:, None] * np.array([1 - max(0, pan), 1 + min(0, pan)])
    at = (int(start * SR) + np.arange(n)) % len(out)
    np.add.at(out, at, y)


def hit(out, a, start, gain, pan=0.):
    y = a[:SR * 4] * (gain / (np.abs(a).max() or 1)) * np.array([1 - max(0, pan), 1 + min(0, pan)])
    np.add.at(out, (int(start * SR) + np.arange(len(y))) % len(out), y)


def reverb(out, seconds, wet):
    rng = np.random.default_rng(7)
    n = int(seconds * SR)
    ir = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / (seconds * SR / 6))[:, None]
    ir[:int(.02 * SR)] = 0
    pad = np.zeros_like(out)
    pad[:n] = ir
    y = np.stack([np.fft.irfft(np.fft.rfft(out[:, c]) * np.fft.rfft(pad[:, c]), len(out)) for c in (0, 1)], 1)   # по кругу: отзвук конца звучит в начале
    y *= np.sqrt((out ** 2).mean() / (y ** 2).mean())
    return out + y * wet


def save(out, name, loudness):
    out = out * (loudness / np.sqrt((out ** 2).mean()))
    out = np.tanh(out * 1.1) / 1.1
    path = os.path.join(ROOT, 'audio', name + '.mp3')
    out = np.concatenate([out, out[:SR // 2]])                        # запас: карта зацикливает кусок ровно в длину пьесы, без учёта тишины mp3
    pcm = (np.clip(out, -1, 1) * 32767).astype('<i2').tobytes()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', '96k', path], input=pcm, check=True)
    print(name, round(len(out) / SR, 2), 'с, пик', round(float(np.abs(out).max()), 2), os.path.getsize(path) // 1024, 'КБ')


def calm(I):
    """Спокойная: ре минор, 68 ударов, 16 тактов."""
    beat = 60 / 68
    out = np.zeros((int(64 * beat * SR), 2))
    chords = ['D3 F3 A3', 'A#2 D3 F3', 'F2 A2 C3', 'C3 E3 G3', 'D3 F3 A3', 'A#2 D3 F3', 'G2 A#2 D3', 'A2 C#3 E3'] * 2
    for bar, chord in enumerate(chords):
        t = bar * 4 * beat
        keys = [midi(k) for k in chord.split()]
        note(out, I['cello'], t, 4 * beat, keys[0] - 12 if keys[0] > midi('C3') else keys[0], .30, 1.2, 1.4, -.2)
        for k, pan in zip(keys, (-.35, .1, .4)):
            note(out, I['violins'], t, 4 * beat, k + 12, .12, 1.6, 1.6, pan)
        arp = [keys[0], keys[1], keys[2], keys[0] + 12, keys[2], keys[1], keys[2], keys[1]]
        for i, k in enumerate(arp):
            note(out, I['piano'], t + i * beat / 2, beat * 1.6, k + 12, .16 if i % 4 == 0 else .11, .005, .9, .15)
    melody = 'A4:3 F4:1 D4:4 C5:3 A4:1 G4:4 A4:2 D5:2 D5:2 C5:2 A#4:3 G4:1 A4:4'.split()
    t = 32 * beat
    for m in melody:
        k, n = m.split(':')
        note(out, I['horn'], t, int(n) * beat * .95, midi(k) - 12, .17, .25, .7, .25)
        t += int(n) * beat
    save(reverb(out, 2.6, .5), 'music-calm', .085)


def battle(I):
    """Боевая: ре минор, 132 удара, 24 такта."""
    beat = 60 / 132
    out = np.zeros((int(96 * beat * SR), 2))
    roots = ['D2', 'D2', 'A#1', 'C2', 'D2', 'D2', 'G1', 'A1'] * 3
    for bar, r in enumerate(roots):
        t, root = bar * 4 * beat, midi(r)
        for i, step in enumerate([0, 0, 12, 0, 3, 0, 7, 0]):
            note(out, I['spic'], t + i * beat / 2, beat * .45, root + step, .42 if i % 2 == 0 else .27, .004, .12, -.25)
            if bar >= 8:
                note(out, I['spic'], t + i * beat / 2, beat * .45, root + step + 12, .16, .004, .12, .3)
        for at, g in ((0, .55), (1.5, .28), (2, .42), (3.5, .25)):
            hit(out, I['timp'], t + at * beat, g, .1)
        hit(out, I['drum'], t, .55)
        if bar % 2:
            hit(out, I['drum'], t + 2.5 * beat, .3)
        note(out, I['tuba'], t, beat * 1.6, root, .3, .03, .25)
        if bar >= 4:
            for k in (root + 12, root + 19):
                note(out, I['trombone'], t, beat * .8, k, .15, .02, .2, .3)
                note(out, I['trombone'], t + 2.5 * beat, beat * .5, k, .11, .02, .15, .3)
    theme = 'D4:2 F4:1 A4:1 A4:3 G4:1 F4:2 D4:2 E4:4 D4:2 F4:1 A4:1 C5:3 A4:1 A#4:2 G4:2 A4:4'.split()
    t = 32 * beat
    for _ in range(2):
        for m in theme:
            k, n = m.split(':')
            note(out, I['horn'], t, int(n) * beat * .9, midi(k) - 12, .26, .05, .3, -.1)
            note(out, I['violins'], t, int(n) * beat * .9, midi(k), .13, .12, .35, .35)
            t += int(n) * beat
    save(reverb(out, 1.6, .35), 'music-battle', .11)


def main():
    folders = [os.path.join(d, 'VSCO-2-CE') if os.path.isdir(os.path.join(d, 'VSCO-2-CE')) else d for d in sys.argv[1:]]
    drum = load(sorted(p for d in folders for p in glob.glob(os.path.join(d, 'VSCO 1 Percussion/drums/bass/bdrum_ff_1.wav')))[0])
    timp = load(sorted(p for d in folders for p in glob.glob(os.path.join(d, 'Percussion/Timpani/Timpani1_Hit_v3_rr1*.wav')))[0])
    I = {
        'violins': instrument(folders, 'Strings/Violin Section/susVib/*.wav', r'_v1'),
        'cello': instrument(folders, 'Strings/Cello Section/susvib/*.wav', r'_v1_1'),
        'spic': instrument(folders, 'Strings/Cello Section/spic/*.wav', r'_v2_RR1'),
        'horn': instrument(folders, 'Brass/F Horn/sus/*.wav', r'_v2_1'),
        'trombone': instrument(folders, 'Brass/Tenor Trombone/sus/*.wav', r'_v2_1'),
        'tuba': instrument(folders, 'Brass/Tuba/sus/*.wav', r'_v2_rr1'),
        'piano': instrument(folders, 'Keys/Upright Piano/*.wav', r'dyn2_rr1'),
        'drum': drum, 'timp': timp,
    }
    calm(I)
    battle(I)


if __name__ == '__main__':
    main()
