const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const source = path.join(root, 'build', 'web-mobile');
const destination = path.join(root, 'docs');

if (!fs.existsSync(path.join(source, 'index.html'))) {
    throw new Error('Missing build/web-mobile/index.html. Build web-mobile in Cocos Creator first.');
}

fs.rmSync(destination, { recursive: true, force: true });
fs.cpSync(source, destination, { recursive: true });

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
    preload(`assets/${bundle}/index.js`, 'script', true);
    preload(`assets/${bundle}/config.json`, 'fetch', true);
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
const index = path.join(destination, 'index.html');
fs.writeFileSync(index, fs.readFileSync(index, 'utf8').replace('</head>', `${hints.join('\n')}\n</head>`));
fs.writeFileSync(path.join(destination, '.nojekyll'), '');
fs.writeFileSync(path.join(destination, 'CNAME'), 'game.gongganghao.com\n');
console.log(`Published ${source} to ${destination}`);
