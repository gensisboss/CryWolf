const fs = require('node:fs');
const path = require('node:path');
const { search } = require('./campaign-search.cjs');
const layouts = require('./campaign-layouts.json');

const symbols = { '.': 0, S: 10, W: 20, '~': 30, '#': 31, T: 40, V: 50, B: 60 };
const variants = { S: 5, W: 5, B: 4, T: 4, V: 4 };

function compile({ title, goal, grid }, index) {
    const counts = {};
    const map = grid.split('/').map(row => Array.from(row, token => {
        if (!(token in symbols)) throw Error(`${title}: unknown tile ${token}`);
        if (!variants[token]) return symbols[token];
        const skin = counts[token] ?? Math.floor(index / 10);
        counts[token] = skin + 1;
        return symbols[token] + skin % variants[token];
    }));
    if (map.some(row => row.length !== map[0].length)) throw Error(`${title}: uneven rows`);
    return { title, goal, map, moveObstacle: 0 };
}

const levels = layouts.map(compile);
if (require.main === module) {
    for (const level of levels) {
        if (!search(level, { safe: true })) throw Error(`No safe route: ${level.title}`);
    }
    const file = path.join(__dirname, '../assets/resources/data/levels.json');
    fs.writeFileSync(file, JSON.stringify({ levels }, null, 2) + '\n');
}
module.exports = levels;
