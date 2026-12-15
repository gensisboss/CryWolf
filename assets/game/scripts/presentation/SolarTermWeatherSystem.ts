import {
    _decorator,
    Color,
    Component,
    Graphics,
    Layers,
    Node,
    resources,
    Sprite,
    SpriteFrame,
    Texture2D,
    UIOpacity,
    UITransform,
    Vec3,
} from 'cc';

const { ccclass, property } = _decorator;

type SeasonKind = 'spring' | 'summer' | 'autumn' | 'winter';
type WeatherKind = 'sunny' | 'cloudy' | 'rain' | 'storm' | 'mist' | 'leaf' | 'frost' | 'snow' | 'heavySnow';

interface SolarTermWeatherConfig {
    term: number;
    key: string;
    season: SeasonKind;
    weather: WeatherKind;
    tint: Color;
    haze: Color;
    particleColor: Color;
    cloudOpacity: number;
    particleCount: number;
    wind: number;
    speed: number;
}

interface WeatherParticle {
    node: Node;
    graphics: Graphics;
    x: number;
    y: number;
    size: number;
    speed: number;
    drift: number;
    alpha: number;
    variant: number;
}

const DESIGN_WIDTH = 1080;
const DESIGN_HEIGHT = 1920;
const CLOUD_FRAME_PATH = 'art/cloud-panel/spriteFrame';

// Shadow, midtone and highlight for the orchard, shrubs and grass tiles.
const FOLIAGE = {
    spring: [[45, 100, 71], [108, 185, 76], [226, 248, 151]],
    summer: [[19, 74, 65], [38, 155, 91], [166, 230, 114]],
    autumn: [[111, 48, 42], [224, 103, 37], [255, 228, 126]],
    winter: [[48, 85, 113], [134, 190, 218], [252, 254, 255]],
};

function colorVegetation(texture: Texture2D, season: SeasonKind, source = texture): boolean {
    const image = source.image?.data;
    if (typeof HTMLImageElement === 'undefined' || !(image instanceof HTMLImageElement)) return false;
    const canvas = document.createElement('canvas');
    canvas.width = texture.width;
    canvas.height = texture.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;
    // Always sample the original artwork, never the previous season's pixels.
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = pixels.data;
    const palette = FOLIAGE[season];
    for (let i = 0; i < data.length; i += 4) {
        const green = data[i + 1];
        const chroma = Math.min(green - data[i], green - data[i + 2]);
        if (chroma <= 0 || !data[i + 3]) continue;
        const weight = Math.min(1, chroma / 18);
        const tone = Math.max(0, Math.min(2, (green - 80) / 80));
        const low = tone < 1 ? 0 : 1;
        for (let channel = 0; channel < 3; channel++) {
            const start = palette[low][channel];
            const color = start + (palette[low + 1][channel] - start) * (tone - low);
            data[i + channel] += (color - data[i + channel]) * weight;
        }
    }
    ctx.putImageData(pixels, 0, 0);
    texture.uploadData(canvas);
    return true;
}

const SPRING_TINT = new Color(136, 216, 100, 52);
const SUMMER_TINT = new Color(66, 176, 68, 50);
const AUTUMN_TINT = new Color(222, 178, 62, 58);
const WINTER_TINT = new Color(218, 238, 250, 82);

const TERM_CONFIGS: SolarTermWeatherConfig[] = [
    { term: 1, key: 'lichun', season: 'spring', weather: 'cloudy', tint: SPRING_TINT, haze: new Color(190, 238, 168, 34), particleColor: new Color(255, 232, 188, 150), cloudOpacity: 135, particleCount: 18, wind: 10, speed: 18 },
    { term: 2, key: 'yushui', season: 'spring', weather: 'rain', tint: new Color(116, 196, 112, 56), haze: new Color(162, 216, 188, 62), particleColor: new Color(116, 184, 210, 140), cloudOpacity: 185, particleCount: 34, wind: 8, speed: 210 },
    { term: 3, key: 'jingzhe', season: 'spring', weather: 'storm', tint: new Color(88, 156, 108, 72), haze: new Color(74, 112, 108, 84), particleColor: new Color(105, 174, 210, 170), cloudOpacity: 215, particleCount: 48, wind: 28, speed: 270 },
    { term: 4, key: 'chunfen', season: 'spring', weather: 'sunny', tint: new Color(150, 224, 94, 44), haze: new Color(255, 238, 158, 32), particleColor: new Color(255, 218, 160, 130), cloudOpacity: 80, particleCount: 16, wind: 14, speed: 24 },
    { term: 5, key: 'qingming', season: 'spring', weather: 'mist', tint: new Color(142, 204, 128, 56), haze: new Color(210, 232, 204, 92), particleColor: new Color(224, 238, 224, 112), cloudOpacity: 165, particleCount: 24, wind: 7, speed: 30 },
    { term: 6, key: 'guyu', season: 'spring', weather: 'rain', tint: new Color(120, 206, 104, 58), haze: new Color(166, 222, 174, 66), particleColor: new Color(106, 186, 214, 148), cloudOpacity: 190, particleCount: 40, wind: 12, speed: 225 },
    { term: 7, key: 'lixia', season: 'summer', weather: 'sunny', tint: SUMMER_TINT, haze: new Color(255, 230, 120, 34), particleColor: new Color(255, 206, 84, 136), cloudOpacity: 70, particleCount: 12, wind: 10, speed: 18 },
    { term: 8, key: 'xiaoman', season: 'summer', weather: 'cloudy', tint: new Color(74, 180, 72, 54), haze: new Color(188, 226, 154, 46), particleColor: new Color(255, 220, 98, 140), cloudOpacity: 145, particleCount: 18, wind: 12, speed: 22 },
    { term: 9, key: 'mangzhong', season: 'summer', weather: 'rain', tint: new Color(64, 178, 72, 60), haze: new Color(132, 208, 162, 68), particleColor: new Color(90, 174, 212, 150), cloudOpacity: 200, particleCount: 42, wind: 15, speed: 235 },
    { term: 10, key: 'xiazhi', season: 'summer', weather: 'sunny', tint: new Color(70, 184, 52, 46), haze: new Color(255, 218, 92, 48), particleColor: new Color(255, 214, 92, 156), cloudOpacity: 62, particleCount: 14, wind: 8, speed: 20 },
    { term: 11, key: 'xiaoshu', season: 'summer', weather: 'mist', tint: new Color(88, 176, 54, 52), haze: new Color(246, 218, 112, 74), particleColor: new Color(255, 228, 142, 118), cloudOpacity: 95, particleCount: 18, wind: 6, speed: 26 },
    { term: 12, key: 'dashu', season: 'summer', weather: 'storm', tint: new Color(62, 148, 72, 76), haze: new Color(70, 104, 104, 84), particleColor: new Color(88, 164, 214, 180), cloudOpacity: 225, particleCount: 54, wind: 34, speed: 300 },
    { term: 13, key: 'liqiu', season: 'autumn', weather: 'leaf', tint: AUTUMN_TINT, haze: new Color(244, 206, 104, 42), particleColor: new Color(238, 154, 42, 184), cloudOpacity: 90, particleCount: 26, wind: 26, speed: 42 },
    { term: 14, key: 'chushu', season: 'autumn', weather: 'sunny', tint: new Color(226, 184, 70, 52), haze: new Color(255, 224, 128, 44), particleColor: new Color(242, 170, 52, 158), cloudOpacity: 75, particleCount: 16, wind: 18, speed: 28 },
    { term: 15, key: 'bailu', season: 'autumn', weather: 'mist', tint: new Color(214, 180, 92, 58), haze: new Color(232, 226, 196, 96), particleColor: new Color(238, 234, 210, 120), cloudOpacity: 145, particleCount: 28, wind: 8, speed: 26 },
    { term: 16, key: 'qiufen', season: 'autumn', weather: 'leaf', tint: new Color(224, 174, 66, 62), haze: new Color(244, 202, 104, 46), particleColor: new Color(226, 132, 34, 190), cloudOpacity: 110, particleCount: 34, wind: 30, speed: 48 },
    { term: 17, key: 'hanlu', season: 'autumn', weather: 'mist', tint: new Color(198, 164, 96, 70), haze: new Color(210, 218, 202, 110), particleColor: new Color(232, 234, 216, 128), cloudOpacity: 170, particleCount: 30, wind: 10, speed: 28 },
    { term: 18, key: 'shuangjiang', season: 'autumn', weather: 'frost', tint: new Color(196, 178, 128, 74), haze: new Color(226, 232, 218, 112), particleColor: new Color(236, 248, 248, 150), cloudOpacity: 150, particleCount: 24, wind: 8, speed: 24 },
    { term: 19, key: 'lidong', season: 'winter', weather: 'frost', tint: WINTER_TINT, haze: new Color(222, 238, 248, 112), particleColor: new Color(240, 250, 255, 155), cloudOpacity: 150, particleCount: 24, wind: 12, speed: 28 },
    { term: 20, key: 'xiaoxue', season: 'winter', weather: 'snow', tint: new Color(220, 238, 250, 92), haze: new Color(228, 242, 250, 120), particleColor: new Color(250, 255, 255, 190), cloudOpacity: 175, particleCount: 36, wind: 14, speed: 46 },
    { term: 21, key: 'daxue', season: 'winter', weather: 'heavySnow', tint: new Color(230, 244, 255, 108), haze: new Color(236, 246, 255, 132), particleColor: new Color(255, 255, 255, 218), cloudOpacity: 205, particleCount: 58, wind: 22, speed: 58 },
    { term: 22, key: 'dongzhi', season: 'winter', weather: 'snow', tint: new Color(212, 232, 250, 90), haze: new Color(224, 238, 250, 112), particleColor: new Color(250, 255, 255, 190), cloudOpacity: 135, particleCount: 30, wind: 10, speed: 40 },
    { term: 23, key: 'xiaohan', season: 'winter', weather: 'mist', tint: new Color(202, 226, 246, 96), haze: new Color(216, 234, 248, 132), particleColor: new Color(242, 250, 255, 144), cloudOpacity: 180, particleCount: 34, wind: 12, speed: 30 },
    { term: 24, key: 'dahan', season: 'winter', weather: 'heavySnow', tint: new Color(226, 242, 255, 116), haze: new Color(236, 246, 255, 146), particleColor: new Color(255, 255, 255, 228), cloudOpacity: 220, particleCount: 64, wind: 24, speed: 64 },
];

@ccclass('SolarTermWeatherSystem')
export class SolarTermWeatherSystem extends Component {
    @property
    private defaultSolarTerm = 1;

    @property
    private cycleTermsInPreview = false;

    private tintLayer: Node | null = null;
    private hazeLayer: Node | null = null;
    private cloudLayer: Node | null = null;
    private particleLayer: Node | null = null;
    private cloudFrame: SpriteFrame | null = null;
    private readonly cloudOrigins: Vec3[] = [];
    private particles: WeatherParticle[] = [];
    private activeConfig: SolarTermWeatherConfig = TERM_CONFIGS[0];
    private previewTerm = 0;
    private elapsed = 0;
    private readonly painted = new WeakMap<Texture2D, SeasonKind>();
    private originalFrame: SpriteFrame | null = null;
    private alternateFrame: SpriteFrame | null = null;
    private previousBackground: Sprite | null = null;
    private fadeFrom: SolarTermWeatherConfig | null = null;
    private fadeTime = 0;

    protected onDestroy(): void {
        this.previousBackground?.node.destroy();
        this.alternateFrame?.texture.destroy();
        this.alternateFrame?.destroy();
    }

    protected start(): void {
        this.ensureRootSize();
        this.ensureLayers();
        this.loadCloudFrame();
        this.applySolarTerm(this.defaultSolarTerm);
    }

    protected update(deltaTime: number): void {
        this.elapsed += deltaTime;
        if (this.cycleTermsInPreview) {
            const term = Math.floor(this.elapsed / 4) % TERM_CONFIGS.length + 1;
            if (term !== this.previewTerm) {
                this.previewTerm = term;
                this.applySolarTerm(term);
            }
        }
        this.animateClouds();
        this.animateParticles(deltaTime);
        if (this.fadeFrom) {
            this.fadeTime += deltaTime;
            const t = Math.min(1, this.fadeTime / 0.25);
            const blend = t * t * (3 - 2 * t);
            this.drawTint(blend);
            if (this.previousBackground?.node.active) {
                this.previousBackground.node.getComponent(UIOpacity)!.opacity = Math.round(255 * (1 - blend));
                if (t === 1) this.previousBackground.node.active = false;
            }
            if (t === 1) this.fadeFrom = null;
        }
    }

    public applySolarTerm(term: number): void {
        const normalized = this.normalizeTerm(term);
        if (this.tintLayer && this.activeConfig.term !== normalized) {
            this.fadeFrom = this.activeConfig;
            this.fadeTime = 0;
        }
        this.activeConfig = TERM_CONFIGS[normalized - 1];
        this.ensureRootSize();
        this.ensureLayers();
        this.applyLandscape();
        this.drawTint(this.fadeFrom ? 0 : 1);
        this.buildClouds();
        this.buildParticles();
    }

    public applyLevel(levelNumber: number): void {
        this.applySolarTerm(((Math.max(1, Math.floor(levelNumber)) - 1) % TERM_CONFIGS.length) + 1);
    }

    private normalizeTerm(term: number): number {
        if (!Number.isFinite(term)) return 1;
        return Math.min(24, Math.max(1, Math.floor(term)));
    }

    private ensureRootSize(): void {
        this.node.layer = Layers.Enum.UI_2D;
        const transform = this.node.getComponent(UITransform) ?? this.node.addComponent(UITransform);
        if (transform.width <= 0 || transform.height <= 0) {
            transform.setContentSize(DESIGN_WIDTH, DESIGN_HEIGHT);
        }
    }

    private applyLandscape(): void {
        const season = this.activeConfig.season;
        const paint = (frame?: SpriteFrame | null) => {
            if (!frame) return;
            // Dynamic atlases would keep a stale copy after a season change.
            frame.packable = false;
            const texture = frame.texture;
            if (!(texture instanceof Texture2D) || this.painted.get(texture) === season) return;
            if (colorVegetation(texture, season)) this.painted.set(texture, season);
        };
        const background = this.node.parent?.getChildByName('Background')?.getComponent(Sprite);
        if (background?.spriteFrame) {
            if (!this.originalFrame) {
                this.originalFrame = background.spriteFrame;
                paint(this.originalFrame);
            } else if (this.painted.get(background.spriteFrame.texture as Texture2D) !== season) {
                this.swapBackground(background, season);
            }
        }
        for (let i = 1; i <= 12; i++) paint(resources.get(`art/grass-tile-${i}/spriteFrame`, SpriteFrame));
    }

    private swapBackground(background: Sprite, season: SeasonKind): void {
        const source = this.originalFrame!.texture;
        if (!(source instanceof Texture2D)) return;
        if (!this.alternateFrame) {
            const texture = new Texture2D();
            texture.reset({ width: source.width, height: source.height });
            this.alternateFrame = new SpriteFrame();
            this.alternateFrame.texture = texture;
            this.alternateFrame.packable = false;
            const layer = new Node('PreviousBackground');
            layer.layer = background.node.layer;
            background.node.addChild(layer);
            const parent = background.node.getComponent(UITransform)!;
            const transform = layer.addComponent(UITransform);
            transform.setAnchorPoint(parent.anchorPoint);
            transform.setContentSize(parent.contentSize);
            this.previousBackground = layer.addComponent(Sprite);
            this.previousBackground.sizeMode = Sprite.SizeMode.CUSTOM;
            layer.addComponent(UIOpacity);
        }
        // Paint the hidden buffer first, then fade the old frame over the opaque new one.
        const next = background.spriteFrame === this.originalFrame ? this.alternateFrame : this.originalFrame!;
        const target = next.texture as Texture2D;
        if (this.painted.get(target) !== season && !colorVegetation(target, season, source)) return;
        this.painted.set(target, season);
        const previous = this.previousBackground!;
        previous.spriteFrame = background.spriteFrame;
        previous.node.getComponent(UIOpacity)!.opacity = 255;
        previous.node.active = !!this.fadeFrom;
        background.spriteFrame = next;
    }

    private ensureLayers(): void {
        this.tintLayer = this.ensureLayer('SeasonTint');
        this.hazeLayer = this.ensureLayer('WeatherHaze');
        this.cloudLayer = this.ensureLayer('WeatherClouds');
        // Graphics-only sibling above the UI, with no touch listeners or input blockers.
        const canvas = this.node.parent!;
        this.particleLayer = this.ensureLayer('WeatherParticles', canvas);
        this.particleLayer.setScale(this.node.scale);
        this.particleLayer.setSiblingIndex(canvas.children.length - 1);
    }

    private ensureLayer(name: string, parent = this.node): Node {
        let node = parent.getChildByName(name);
        if (!node?.isValid) {
            node = new Node(name);
            node.layer = Layers.Enum.UI_2D;
            parent.addChild(node);
        }
        const rootTransform = this.node.getComponent(UITransform)!;
        const transform = node.getComponent(UITransform) ?? node.addComponent(UITransform);
        transform.setContentSize(rootTransform.width, rootTransform.height);
        node.setPosition(0, 0, 0);
        return node;
    }

    private loadCloudFrame(): void {
        resources.load(CLOUD_FRAME_PATH, SpriteFrame, (error, frame) => {
            if (error || !frame) {
                console.warn('[SolarTermWeatherSystem] cloud frame missing', error);
                return;
            }
            this.cloudFrame = frame;
            this.buildClouds();
        });
    }

    private drawTint(blend: number): void {
        const rootTransform = this.node.getComponent(UITransform)!;
        const from = this.fadeFrom ?? this.activeConfig;
        const tint = Color.lerp(new Color(), from.tint, this.activeConfig.tint, blend);
        const haze = Color.lerp(new Color(), from.haze, this.activeConfig.haze, blend);
        tint.a = Math.round(tint.a * 0.5);
        haze.a = Math.round(haze.a * 0.55);
        this.drawFullRect(this.tintLayer!, rootTransform.width, rootTransform.height, tint);
        this.drawFullRect(this.hazeLayer!, rootTransform.width, rootTransform.height, haze);
        const hazeOpacity = this.hazeLayer!.getComponent(UIOpacity) ?? this.hazeLayer!.addComponent(UIOpacity);
        hazeOpacity.opacity = this.lerp(from.weather === 'sunny' ? 150 : 220, this.activeConfig.weather === 'sunny' ? 150 : 220, blend);
    }

    private drawFullRect(node: Node, width: number, height: number, color: Color): void {
        const graphics = node.getComponent(Graphics) ?? node.addComponent(Graphics);
        graphics.clear();
        graphics.fillColor = color;
        graphics.rect(-width / 2, -height / 2, width, height);
        graphics.fill();
    }

    private buildClouds(): void {
        if (!this.cloudLayer || !this.cloudFrame) return;
        this.cloudLayer.destroyAllChildren();
        this.cloudOrigins.length = 0;
        const config = this.activeConfig;
        if (config.weather === 'sunny' && config.cloudOpacity < 80) return;

        const rootTransform = this.node.getComponent(UITransform)!;
        const cloudCount = config.weather === 'storm' || config.weather === 'heavySnow' ? 5 : 3;
        for (let index = 0; index < cloudCount; index += 1) {
            const width = index % 2 === 0 ? 330 : 260;
            const height = width * 0.34;
            const cloud = this.createCloud(width, height);
            const x = -rootTransform.width * 0.43 + index * rootTransform.width * 0.32;
            const y = rootTransform.height * (0.24 - (index % 3) * 0.13);
            cloud.setPosition(x, y, 0);
            this.cloudOrigins.push(new Vec3(x, y, 0));
            const opacity = cloud.getComponent(UIOpacity) ?? cloud.addComponent(UIOpacity);
            opacity.opacity = Math.max(0, Math.round((config.cloudOpacity - index * 12) * 0.24));
            cloud.setScale(index % 2 === 0 ? 1 : 0.86, index % 2 === 0 ? 1 : 0.86, 1);
        }
    }

    private createCloud(width: number, height: number): Node {
        const node = new Node('WeatherCloud');
        node.layer = Layers.Enum.UI_2D;
        this.cloudLayer!.addChild(node);
        node.addComponent(UITransform).setContentSize(width, height);
        const sprite = node.addComponent(Sprite);
        sprite.sizeMode = Sprite.SizeMode.CUSTOM;
        sprite.spriteFrame = this.cloudFrame;
        sprite.color = this.cloudColorForSeason(this.activeConfig.season);
        return node;
    }

    private cloudColorForSeason(season: SeasonKind): Color {
        if (season === 'autumn') return new Color(255, 246, 218, 255);
        if (season === 'winter') return new Color(238, 248, 255, 255);
        if (season === 'summer') return new Color(232, 244, 230, 255);
        return new Color(246, 255, 238, 255);
    }

    private buildParticles(): void {
        if (!this.particleLayer) return;
        this.particleLayer.destroyAllChildren();
        this.particles = [];
        const config = this.activeConfig;
        if (config.particleCount <= 0) return;

        const rootTransform = this.node.getComponent(UITransform)!;
        for (let index = 0; index < config.particleCount; index += 1) {
            const particleNode = new Node(`WeatherParticle-${index}`);
            particleNode.layer = Layers.Enum.UI_2D;
            this.particleLayer.addChild(particleNode);
            particleNode.addComponent(UITransform).setContentSize(24, 24);
            const graphics = particleNode.addComponent(Graphics);
            const seed = this.seed(index, config.term);
            const particle: WeatherParticle = {
                node: particleNode,
                graphics,
                x: this.lerp(-rootTransform.width / 2, rootTransform.width / 2, seed),
                y: this.lerp(-rootTransform.height / 2, rootTransform.height / 2, this.seed(index + 37, config.term)),
                size: this.lerp(4, 13, this.seed(index + 71, config.term)),
                speed: config.speed * this.lerp(0.72, 1.28, this.seed(index + 101, config.term)),
                drift: config.wind * this.lerp(0.55, 1.35, this.seed(index + 131, config.term)),
                alpha: this.lerp(0.62, 1, this.seed(index + 151, config.term)),
                variant: index % 4,
            };
            this.drawParticle(particle);
            this.particles.push(particle);
        }
    }

    private animateClouds(): void {
        if (!this.cloudLayer) return;
        const rootTransform = this.node.getComponent(UITransform)!;
        this.cloudLayer.children.forEach((cloud, index) => {
            const origin = this.cloudOrigins[index] ?? cloud.position;
            const wave = Math.sin(this.elapsed * (0.34 + index * 0.05) + index * 1.7);
            const drift = Math.sin(this.elapsed * 0.08 + index) * rootTransform.width * 0.05;
            cloud.setPosition(origin.x + drift, origin.y + wave * 8, 0);
        });
    }

    private animateParticles(deltaTime: number): void {
        if (this.particles.length === 0) return;
        const rootTransform = this.node.getComponent(UITransform)!;
        const halfWidth = rootTransform.width / 2;
        const halfHeight = rootTransform.height / 2;
        const config = this.activeConfig;
        const falling = this.isFallingWeather(config.weather);

        for (const particle of this.particles) {
            if (falling) {
                particle.y -= particle.speed * deltaTime;
                particle.x += particle.drift * deltaTime;
            } else {
                particle.x += particle.drift * deltaTime;
                particle.y += Math.sin(this.elapsed * 1.6 + particle.variant) * deltaTime * particle.speed * 0.25;
            }

            if (particle.y < -halfHeight - 36) particle.y = halfHeight + 36;
            if (particle.y > halfHeight + 36) particle.y = -halfHeight - 36;
            if (particle.x > halfWidth + 42) particle.x = -halfWidth - 42;
            if (particle.x < -halfWidth - 42) particle.x = halfWidth + 42;

            particle.node.setPosition(particle.x, particle.y, 0);
            if (config.weather === 'leaf') {
                particle.node.eulerAngles = new Vec3(0, 0, Math.sin(this.elapsed * 2 + particle.variant) * 18);
            }
        }
    }

    private drawParticle(particle: WeatherParticle): void {
        const config = this.activeConfig;
        const g = particle.graphics;
        const color = config.particleColor.clone();
        color.a = Math.floor(color.a * particle.alpha);
        g.clear();
        g.fillColor = color;
        g.strokeColor = color;
        g.lineWidth = Math.max(1, particle.size * 0.16);

        if (config.weather === 'rain' || config.weather === 'storm') {
            g.moveTo(-particle.size * 0.25, particle.size * 1.3);
            g.lineTo(particle.size * 0.14, -particle.size * 1.2);
            g.stroke();
            return;
        }

        if (config.weather === 'snow' || config.weather === 'heavySnow' || config.weather === 'frost') {
            if (particle.variant === 0 && config.weather !== 'frost') {
                const radius = particle.size * 0.65;
                for (let i = 0; i < 3; i++) {
                    const x = radius * Math.cos(i * Math.PI / 3);
                    const y = radius * Math.sin(i * Math.PI / 3);
                    g.moveTo(-x, -y);
                    g.lineTo(x, y);
                }
                g.stroke();
                return;
            }
            g.circle(0, 0, particle.size * (config.weather === 'frost' ? 0.25 : 0.38));
            g.fill();
            return;
        }

        if (config.weather === 'leaf') {
            g.ellipse(0, 0, particle.size * 0.36, particle.size * 0.8);
            g.fill();
            g.moveTo(0, -particle.size * 0.68);
            g.lineTo(0, particle.size * 0.68);
            g.stroke();
            return;
        }

        g.circle(0, 0, particle.size * 0.42);
        g.fill();
    }

    private isFallingWeather(weather: WeatherKind): boolean {
        return weather === 'rain'
            || weather === 'storm'
            || weather === 'snow'
            || weather === 'heavySnow'
            || weather === 'frost'
            || weather === 'leaf';
    }

    private seed(index: number, salt: number): number {
        const value = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
        return value - Math.floor(value);
    }

    private lerp(min: number, max: number, ratio: number): number {
        return min + (max - min) * ratio;
    }
}
