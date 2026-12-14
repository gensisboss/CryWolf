const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const { createInitialState, resolveTurn } = require('../temp/domain-tests/GameRules.js');

const directions = ['up', 'down', 'left', 'right'];

function stateKey(state) {
    const entities = (items) => items.map((item) => `${item.key}:${item.row},${item.col}`).sort().join('|');
    return [
        state.escapedSheep,
        entities(state.sheep),
        entities(state.wolves),
        entities(state.obstacles),
        entities(state.boxes),
        state.traps.map((item) => `${item.row},${item.col}`).sort().join('|'),
    ].join(';');
}

function solve(level, maxDepth = 20, maxStates = 200000) {
    const initial = createInitialState(level);
    const queue = [{ state: initial, depth: 0 }];
    const seen = new Set([stateKey(initial)]);
    for (let cursor = 0; cursor < queue.length && cursor < maxStates; cursor += 1) {
        const current = queue[cursor];
        if (current.depth >= maxDepth) continue;
        for (const direction of directions) {
            const state = resolveTurn(current.state, direction, () => 0).state;
            if (state.status === 'win') return current.depth + 1;
            if (state.status === 'lose') continue;
            const key = stateKey(state);
            if (seen.has(key)) continue;
            seen.add(key);
            queue.push({ state, depth: current.depth + 1 });
        }
    }
    return null;
}

test('all 50 levels have a no-casualty route independent of wolf target selection', () => {
    const file = path.join(__dirname, '..', 'assets', 'resources', 'data', 'levels.json');
    const levels = JSON.parse(fs.readFileSync(file, 'utf8')).levels;
    assert.deepEqual(levels, require('../tools/generate-campaign.cjs'));
    const { search } = require('../tools/campaign-search.cjs');
    const { normalizeLevels } = require('../temp/domain-tests/LevelEditorRules.js');
    normalizeLevels({ levels }).forEach((level, index) => {
        const route = search(level, { safe: true });
        assert.ok(route, `level ${index + 1} needs a safe route`);
        let state = createInitialState(level);
        for (const direction of route.path) {
            state = resolveTurn(state, direction, () => assert.fail('route depends on a wolf attack')).state;
        }
        assert.equal(state.status, 'win');
        assert.equal(state.sheep.length + state.escapedSheep, createInitialState(level).sheep.length);
        if (index < 10) assert.ok(route.path.length <= 6);
        if (index >= 40) assert.ok(solve(level) >= 9);
    });
});

test('strengthened campaign levels require multi-step solutions after level ten', () => {
    const file = path.join(__dirname, '..', 'assets', 'resources', 'data', 'levels.json');
    const levels = JSON.parse(fs.readFileSync(file, 'utf8')).levels;
    const expectedDepth = new Map([
        [13, 6], [14, 7], [16, 9], [18, 5], [19, 8], [21, 10],
        [23, 8], [24, 10], [29, 6], [32, 7], [37, 7], [44, 8], [49, 9],
    ]);
    expectedDepth.forEach((minimum, levelNumber) => {
        const depth = solve(levels[levelNumber - 1]);
        assert.ok(depth >= minimum, `level ${levelNumber} should need at least ${minimum} moves`);
    });
});
