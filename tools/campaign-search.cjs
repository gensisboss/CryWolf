const { createInitialState, resolveTurn } = require('../temp/domain-tests/GameRules.js');

const directions = ['up', 'right', 'down', 'left'];
const positions = items => items.map(item => item.row * 20 + item.col).sort((a, b) => a - b).join(',');

// Skins do not affect movement. Keep distinct groups and consumed traps.
function key(state) {
    return [state.escapedSheep, positions(state.sheep), positions(state.wolves),
        positions(state.boxes), positions(state.traps)].join('|');
}

function search(level, { safe = false, maxDepth = 20, limit = 30000 } = {}) {
    const initial = createInitialState(level);
    const queue = [{ state: initial, path: [] }];
    const seen = new Set([key(initial)]);
    let losses = 0;
    for (let i = 0; i < queue.length && i < limit; i++) {
        const { state, path } = queue[i];
        if (path.length >= maxDepth) break;
        for (const dir of directions) {
            const { state: next, events } = resolveTurn(state, dir, () => 0);
            if (next.sheep.length + next.escapedSheep < next.goal ||
                (safe && (events.attacks.length || events.trappedSheep.length))) {
                losses++;
                continue;
            }
            if (next.status === 'win') return {
                path: [...path, dir], states: seen.size, losses,
                trapped: initial.wolves.length - next.wolves.length,
            };
            const hash = key(next);
            if (seen.has(hash)) continue;
            seen.add(hash);
            queue.push({ state: next, path: [...path, dir] });
        }
    }
    return null;
}

module.exports = { search };
