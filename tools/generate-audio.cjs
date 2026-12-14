// Offline mono PCM synthesis. The music wraps note tails across the loop boundary.
const fs = require('node:fs');
const path = require('node:path');
const rate = 22050;
const tau = Math.PI * 2;
const { sin, exp } = Math;
let seed = 73511;
const noise = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 2147483648) - 1;

function clip(name, seconds, peak, arrange) {
    const mix = new Float32Array(Math.round(seconds * rate));
    function add(start, duration, gain, render, attack = 0.004) {
        const offset = Math.round(start * rate);
        for (let i = 0; i < Math.floor(duration * rate); i++) {
            const t = i / rate;
            if (offset + i >= mix.length && name !== 'bgm') break;
            const env = Math.min(1, t / attack, (duration - t) / Math.min(0.09, duration * 0.3));
            mix[(offset + i) % mix.length] += render(t, t / duration) * gain * env;
        }
    }
    function note(pitch, start, length, gain, voice = 'pluck') {
        const hz = 440 * 2 ** ((pitch - 69) / 12);
        const phase = hz * tau;
        add(start, length, gain, (t, u) => {
            const p = phase * t;
            if (voice === 'flute') {
                const air = p + 0.16 * sin(31 * t) * Math.min(1, t * 3);
                return (sin(air) + 0.12 * sin(2 * air)) * sin(Math.PI * u) ** 0.65;
            }
            if (voice === 'bell') return exp(-4.8 * u) * (sin(p) + 0.22 * sin(p * 2.01) + 0.11 * sin(p * 3.48));
            return exp(-4 * u) * (sin(p) + 0.31 * sin(p * 2) + 0.19 * sin(p * 3.005) * exp(-13 * t));
        }, voice === 'flute' ? 0.08 : 0.008);
    }
    function wind(start, duration, gain, cutoff) {
        let low = 0, floor = 0;
        add(start, duration, gain, (t, u) => {
            low += (noise() - low) * cutoff * (1 - u * 0.64);
            floor += (low - floor) * 0.035;
            return (low - floor) * sin(Math.PI * u) ** 1.6;
        });
    }
    arrange({ add, note, wind });
    const wav = Buffer.alloc(44 + mix.length * 2);
    wav.write('RIFF'); wav.writeUInt32LE(wav.length - 8, 4); wav.write('WAVEfmt ', 8);
    wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22);
    wav.writeUInt32LE(rate, 24); wav.writeUInt32LE(rate * 2, 28);
    wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34);
    wav.write('data', 36); wav.writeUInt32LE(mix.length * 2, 40);
    const max = mix.reduce((m, sample) => Math.max(m, Math.abs(sample)), 0);
    if (!max) throw Error(`Invalid mix: ${name}`);
    mix.forEach((sample, i) => wav.writeInt16LE(Math.round(sample * 32767 * peak / max), 44 + i * 2));
    fs.writeFileSync(path.join(__dirname, '../assets/resources/audio', `${name}.wav`), wav);
}

// Six eighth notes per bar. The flute answers the first four bars a register lower.
clip('bgm', 32, 0.51, ({ note }) => {
    const chords = [
        [48, 55, 64, 67], [43, 55, 62, 71], [45, 52, 60, 67], [41, 53, 60, 69],
        [48, 55, 64, 67], [40, 52, 59, 67], [41, 53, 60, 69], [43, 55, 62, 67],
        [45, 52, 60, 69], [40, 52, 59, 67], [41, 53, 60, 69], [48, 55, 64, 67],
        [38, 50, 57, 65], [43, 55, 62, 71], [48, 55, 64, 67], [43, 55, 62, 69],
    ];
    const melody = [
        [76, 79, 81], [79, 74], [72, 76, 79], [77], [76, 72, 74], [71, 67], [69, 72, 77], [74],
        [69, 72, 76], [71, 67], [69, 72, 74], [76], [77, 81, 79], [74, 71], [72, 76, 79], [74, 71],
    ];
    chords.forEach((chord, bar) => {
        const start = bar * 2;
        note(chord[0], start, 1.94, 0.62);
        const pattern = bar % 2 ? [2, 1, 3, 2] : [1, 2, 3, 2, 1];
        pattern.forEach((index, step) => note(chord[index], start + (step+1)/3 + 0.012 * (step%2), 1.08, 0.29));
        melody[bar].forEach((pitch, i, line) => {
            const time = start + (i === 2 ? 1.35 : i);
            note(pitch, time, i === line.length - 1 ? 1.55 : 0.86, 0.38, bar < 8 ? 'bell' : 'flute');
            note(pitch, time + 0.245, 0.96, 0.06, 'bell');
        });
    });
});

clip('slide', 0.21, 0.26, ({ wind, add }) => {
    wind(0, 0.19, 0.6, 0.23);
    add(0.02, 0.17, 0.12, (t, u) => sin(tau * t * (166 - 32*u)) * sin(Math.PI*u));
});
clip('transition', 0.55, 0.24, ({ wind, note }) => {
    wind(0, 0.55, 0.65, 0.11);
    note(67, 0.06, 0.38, 0.07, 'flute'); note(72, 0.16, 0.38, 0.06, 'flute');
});
clip('wolf', 0.22, 0.36, ({ add, wind }) => {
    add(0, 0.22, 0.4, (t, u) => sin(tau*t*(86+19*u)+1.8*sin(233*t))*sin(Math.PI*u));
    wind(0, 0.2, 0.7, 0.17);
});
clip('eat', 0.17, 0.42, ({ wind, note }) => {
    wind(0, 0.076, 0.64, 0.51); note(49, 0, 0.16, 0.52); note(43, 0.046, 0.12, 0.42);
});
clip('trap', 0.26, 0.42, ({ add, wind }) => {
    wind(0, 0.075, 0.65, 0.62);
    add(0, 0.25, 0.56, (t, u) => sin(tau * t * (310 - 139 * u)) * exp(-5*u));
});
for (const [name, notes, step, tail, peak] of [
    ['click', [74, 81], 0.028, 0.09, 0.29], ['guide', [72, 76], 0.083, 0.24, 0.32],
    ['undo', [76, 72, 67], 0.064, 0.21, 0.33], ['escape', [79, 84], 0.11, 0.36, 0.41],
    ['death', [64, 60, 55], 0.074, 0.25, 0.36], ['lose', [62, 59, 55, 48], 0.16, 0.61, 0.4],
    ['win', [72, 76, 79, 81, 84], 0.123, 0.77, 0.42],
]) {
    clip(name, step * (notes.length-1) + tail, peak, ({ note }) => {
        notes.forEach((pitch, i) => note(pitch, i*step, tail, 0.7, ['escape','win','guide'].includes(name) ? 'bell' : 'pluck'));
        if (name === 'win') [48, 55, 64].forEach(pitch => note(pitch, 0.47, tail, 0.29));
    });
}
