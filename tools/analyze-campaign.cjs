const { search } = require('./campaign-search.cjs');
const { normalizeLevels } = require('../temp/domain-tests/LevelEditorRules.js');
const levels = normalizeLevels(require('../assets/resources/data/levels.json'));
levels.forEach((level, index) => {
    const best = search(level);
    const safe = search(level, { safe: true });
    if (!best || !safe) throw Error(`No verified route for ${level.title}`);
    console.log(`${index + 1} ${level.title} goal=${level.goal} depth=${best.path.length} ` +
        `states=${best.states} losses=${best.losses} safe=${safe.path.map(d => d[0]).join('')} trapped=${safe.trapped}`);
});
