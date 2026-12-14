import { AudioClip, AudioSource, Graphics, Color, Node, resources, Sprite, sys, tween, Tween } from 'cc';
import { bindButton, createUiNode } from './UiFactory';

export type SoundKey = 'click' | 'slide' | 'escape' | 'wolf' | 'eat' | 'death' | 'trap' | 'win' | 'lose' | 'transition' | 'undo' | 'guide';

const SOUND_KEYS: SoundKey[] = ['click', 'slide', 'escape', 'wolf', 'eat', 'death', 'trap', 'win', 'lose', 'transition', 'undo', 'guide'];

export class SoundManager {
    private readonly source: AudioSource;
    private readonly musicSource: AudioSource;
    private readonly clips = new Map<SoundKey, AudioClip>();
    private music: AudioClip | null = null;
    private muted = false;
    private readonly mix = { volume: 0.32 };

    public constructor(host: Node) {
        const effectsNode = new Node('EffectAudio');
        const musicNode = new Node('BackgroundMusic');
        host.addChild(effectsNode);
        host.addChild(musicNode);
        this.source = effectsNode.addComponent(AudioSource);
        this.musicSource = musicNode.addComponent(AudioSource);
        this.musicSource.loop = true;
        this.musicSource.volume = this.mix.volume;
        try { this.muted = sys.localStorage.getItem('crywolf-muted') === '1'; } catch { /* Session only. */ }
    }

    public bindToggle(node: Node): void {
        const sprite = node.getComponent(Sprite)!;
        const mark = node.getChildByName('Muted') ?? createUiNode(node, 'Muted', 32, 32);
        const line = mark.getComponent(Graphics) ?? mark.addComponent(Graphics);
        line.clear();
        line.strokeColor = new Color(255, 114, 83);
        line.lineWidth = 4;
        line.moveTo(-13, -11);
        line.lineTo(13, 15);
        line.stroke();
        const refresh = (): void => {
            mark.active = this.muted;
            sprite.grayscale = this.muted;
        };
        refresh();
        bindButton(node, () => {
            this.muted = !this.muted;
            refresh();
            if (this.muted) this.musicSource.pause();
            else this.play('guide', 0.5);
            try { sys.localStorage.setItem('crywolf-muted', this.muted ? '1' : '0'); } catch { /* Session only. */ }
        }).clickSoundEnabled = false;
    }

    public async load(): Promise<void> {
        await Promise.all(SOUND_KEYS.map(async (key) => {
            try {
                const clip = await new Promise<AudioClip>((resolve, reject) => {
                    resources.load(`audio/${key}`, AudioClip, (error, asset) => {
                        if (error || !asset) reject(error ?? new Error(`Missing sound: ${key}`));
                        else resolve(asset);
                    });
                });
                this.clips.set(key, clip);
            } catch {
                // Sound is optional and must never prevent the game from starting.
            }
        }));
        try {
            this.music = await new Promise<AudioClip>((resolve, reject) => {
                resources.load('audio/bgm', AudioClip, (error, asset) => {
                    if (error || !asset) reject(error ?? new Error('Missing background music'));
                    else resolve(asset);
                });
            });
        } catch {
            this.music = null;
        }
    }

    public play(key: SoundKey, volume = 1): void {
        if (this.muted) return;
        this.playMusic();
        const clip = this.clips.get(key);
        if (!clip) return;
        if (key === 'win' || key === 'lose') {
            Tween.stopAllByTarget(this.mix);
            const update = (): void => { this.musicSource.volume = this.mix.volume; };
            tween(this.mix).to(0.08, { volume: 0.10 }, { onUpdate: update })
                .delay(0.68).to(0.52, { volume: 0.32 }, { onUpdate: update }).start();
        }
        this.source.playOneShot(clip, volume);
    }

    public playMusic(): void {
        if (this.muted || !this.music || this.musicSource.playing) return;
        if (this.musicSource.clip !== this.music) this.musicSource.clip = this.music;
        this.musicSource.play();
    }
}
