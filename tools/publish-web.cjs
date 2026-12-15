const fs = require('node:fs');
const { createHash } = require('node:crypto');
const path = require('node:path');

const root = path.join(__dirname, '..');
const source = path.join(root, 'build', 'web-mobile');
const destination = path.join(root, 'docs');

if (!fs.existsSync(path.join(source, 'index.html'))) {
    throw new Error('Missing build/web-mobile/index.html. Build web-mobile in Cocos Creator first.');
}

// Keep one previous bundle for clients with a cached landing page.
const mainDir = path.join(destination, 'assets/main');
const index = path.join(destination, 'index.html');
let previous = fs.existsSync(index) && fs.readFileSync(index, 'utf8').match(/assets\/main\/index\.([a-f0-9]{12})\.js/)?.[1];
const bundleFiles = [['index', 'js'], ['config', 'json']];
const hash = createHash('sha256');
for (const [name, ext] of bundleFiles) hash.update(fs.readFileSync(path.join(source, 'assets/main', `${name}.${ext}`)));
const version = hash.digest('hex').slice(0, 12);
const retained = new Map();
if (previous === version) {
    previous = fs.readdirSync(mainDir).map(file => /^index\.([a-f0-9]{12})\.js$/.exec(file)?.[1])
        .find(id => id && id !== version);
}
if (previous) {
    for (const [name, ext] of bundleFiles) {
        const file = path.join(mainDir, `${name}.${previous}.${ext}`);
        if (fs.existsSync(file)) retained.set(file, fs.readFileSync(file));
    }
}
fs.rmSync(destination, { recursive: true, force: true });
fs.cpSync(source, destination, { recursive: true });
for (const [file, data] of retained) fs.writeFileSync(file, data);
for (const [name, ext] of bundleFiles) {
    fs.copyFileSync(path.join(mainDir, `${name}.${ext}`), path.join(mainDir, `${name}.${version}.${ext}`));
}

const resourcesRoot = path.join(destination, 'assets', 'resources');
const nativeSource = path.join(resourcesRoot, 'native');
const nativeDestination = path.join(resourcesRoot, 'native-assets');
const resourcesConfigPath = path.join(resourcesRoot, 'config.json');
if (fs.existsSync(nativeSource)) {
    fs.renameSync(nativeSource, nativeDestination);
    const resourcesConfig = JSON.parse(fs.readFileSync(resourcesConfigPath, 'utf8'));
    resourcesConfig.nativeBase = 'native-assets';
    fs.writeFileSync(resourcesConfigPath, JSON.stringify(resourcesConfig));
}

// Start the engine and scene downloads while SystemJS is still bootstrapping.
const hints = [];
function preload(file, as, cors = false) {
    if (fs.existsSync(path.join(destination, file))) {
        hints.push(`<link rel="preload" href="${file}" as="${as}"${cors ? ' crossorigin' : ''}>`);
    }
}
for (const file of ['cocos-js/cc.js', 'index.js', 'application.js', 'src/chunks/bundle.js']) preload(file, 'script');
for (const file of ['src/settings.json', 'src/import-map.json', 'src/effect.bin']) preload(file, 'fetch', true);
for (const bundle of ['internal', 'main', 'resources']) {
    const suffix = bundle === 'main' ? `.${version}` : '';
    preload(`assets/${bundle}/index${suffix}.js`, 'script', true);
    preload(`assets/${bundle}/config${suffix}.json`, 'fetch', true);
    if (bundle === 'resources') continue;
    const folder = `assets/${bundle}/import`;
    for (const file of fs.readdirSync(path.join(destination, folder), { recursive: true })) {
        if (file.endsWith('.json')) preload(`${folder}/${file.split(path.sep).join('/')}`, 'fetch', true);
    }
}
for (const name of ['main-bg', 'hero-main', 'title-logo']) {
    const { uuid } = JSON.parse(fs.readFileSync(path.join(root, `assets/resources/art/${name}.png.meta`), 'utf8'));
    preload(`assets/resources/native-assets/${uuid.slice(0, 2)}/${uuid}.png`, 'image', true);
}
const entry = `System.import('./index.js')`;
const html = fs.readFileSync(index, 'utf8').replace('width=device-width,', 'width=device-width,viewport-fit=cover,');
if (!html.includes(entry)) throw new Error('Unexpected Cocos entry point');
const boot = `System.import('cc').then(function (cc) {
        cc.game.onPostBaseInitDelegate.add(function () {
            const versions = cc.settings.querySettings('assets', 'bundleVers');
            cc.settings.overrideSettings('assets', 'bundleVers', Object.assign({}, versions, { main: '${version}' }));
        });
        return ${entry};
    })`;
fs.writeFileSync(index, html.replace(entry, boot).replace('</head>', `${hints.join('\n')}\n</head>`));
fs.writeFileSync(path.join(destination, '.nojekyll'), '');
fs.writeFileSync(path.join(destination, 'CNAME'), 'game.gongganghao.com\n');
console.log(`Published ${source} to ${destination}`);
