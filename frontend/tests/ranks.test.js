import assert from 'node:assert/strict';
import test from 'node:test';
import { ALL_RANK_BORDERS, RANKS, RANK_BORDER_REWARDS, getRank, rankHoursLabel, rankInk } from '../src/utils/ranks.js';

const luminance = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
        const channel = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
        return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
    const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (light + 0.05) / (dark + 0.05);
};

test('ranks change at the same hours as before', () => {
    assert.equal(getRank(0).title, 'Iron Novice');
    assert.equal(getRank(4.99).title, 'Iron Novice');
    assert.equal(getRank(5).title, 'Silver Scholar');
    assert.equal(getRank(15).title, 'Gold Academic');
    assert.equal(getRank(30).title, 'Platinum Prodigy');
    assert.equal(getRank(50).title, 'Diamond Researcher');
    assert.equal(getRank(100).title, 'Immortal Genius');
    assert.equal(getRank(179.3).title, 'Radiant Polymath');
    assert.equal(getRank(250).title, 'Transcendent Luminary');
});

test('next rank hours, with none after the top rank', () => {
    assert.equal(getRank(2).nextAt, 5);
    assert.equal(getRank(179.3).nextAt, 250);
    assert.equal(getRank(300).nextAt, null);
});

test('missing or bad hours count as zero', () => {
    assert.equal(getRank(undefined).title, 'Iron Novice');
    assert.equal(getRank('not a number').title, 'Iron Novice');
    assert.equal(getRank('12.5').title, 'Silver Scholar');
});

test('saved border colour keys are unchanged', () => {
    assert.deepEqual(RANK_BORDER_REWARDS.map(({ color }) => color), ['#cbd5e1', '#fbbf24', '#2dd4bf', '#38bdf8', '#e11d48', '#fef08a', '#c084fc']);
    assert.deepEqual(RANK_BORDER_REWARDS.map(({ unlockAt }) => unlockAt), [5, 15, 30, 50, 100, 150, 250]);
    assert.equal(ALL_RANK_BORDERS[0].color, '#57534e');
    assert.equal(ALL_RANK_BORDERS.length, 8);
});

test('rank text is readable on white and on its own tint', () => {
    for (const rank of RANKS) {
        assert.ok(contrast(rank.ink, '#ffffff') >= 4.5, `${rank.title} on white`);
        assert.ok(contrast(rank.ink, '#f4f7ef') >= 4.5, `${rank.title} on the Forest page colour`);
    }
});

test('hour ranges read like the old rank guide', () => {
    assert.equal(rankHoursLabel(RANKS[0]), '0 - 4 hrs');
    assert.equal(rankHoursLabel(RANKS[6]), '150 - 249 hrs');
    assert.equal(rankHoursLabel(RANKS[7]), '250+ hrs');
});

test('rank text is readable on every dark workspace background', () => {
    // Darkest pages and lightest hover colours across the five dark palettes in workspace.css.
    const darkGrounds = ['#0d141a', '#17120b', '#191013', '#32232a', '#30271b', '#282235'];
    for (const rank of RANKS) {
        for (const ground of darkGrounds) assert.ok(contrast(rank.inkDark, ground) >= 4.5, `${rank.title} on ${ground}`);
    }
});

test('rank text colour switches with the light or dark workspace', () => {
    assert.equal(rankInk(RANKS[4]), 'light-dark(#075985, #7dd3fc)');
    assert.equal(rankInk(getRank(0)), 'light-dark(#57534e, #d6d3d1)');
});
