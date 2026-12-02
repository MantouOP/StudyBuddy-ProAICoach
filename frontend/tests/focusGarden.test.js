import assert from 'node:assert/strict';
import test from 'node:test';
import { getGardenSessions, getGrowthProgress, getPlantLayers, getPlantScale } from '../src/utils/focusGarden.js';

test('growth follows the elapsed fraction of a focus session', () => {
    assert.equal(getGrowthProgress(25 * 60, 25 * 60), 0);
    assert.equal(getGrowthProgress(25 * 60, 15 * 60), 0.4);
    assert.equal(getGrowthProgress(25 * 60, 0), 1);
});

test('growth stays within its display bounds', () => {
    assert.equal(getGrowthProgress(0, 0), 0);
    assert.equal(getGrowthProgress(60, 120), 0);
    assert.equal(getGrowthProgress(60, -10), 1);
});

test('longer focus sessions have larger starting and mature plants', () => {
    assert.ok(getPlantScale(100, 0) > getPlantScale(25, 0) + 0.15);
    assert.ok(getPlantScale(100) > getPlantScale(25));
    assert.ok(getPlantScale(25) > getPlantScale(5));
});

test('the timer plant grows as selected minutes elapse', () => {
    const [sprout, sapling, mature] = [6000, 3000, 0].map(remaining =>
        getPlantScale(100, getGrowthProgress(6000, remaining))
    );
    assert.ok(sprout < sapling && sapling < mature);
    assert.equal(mature, getPlantScale(100));
});

test('plant size is bounded even with invalid timer settings', () => {
    assert.equal(getPlantScale(100, -1), getPlantScale(100, 0));
    assert.equal(getPlantScale(100, 2), getPlantScale(100, 1));
    assert.equal(getPlantScale(NaN, 0), getPlantScale(25, 0));
    assert.ok(getPlantScale(1, 0) > 0);
    assert.ok(getPlantScale(200, 1) <= 1);
});

test('branches unfurl before the canopy fills in and blossoms open', () => {
    assert.deepEqual(getPlantLayers(0), { branches: 0, canopy: 0, blooms: 0 });
    const early = getPlantLayers(0.2);
    assert.ok(early.branches > 0 && early.branches < 1);
    assert.equal(early.canopy, 0);
    const middle = getPlantLayers(0.5);
    assert.equal(middle.branches, 1);
    assert.ok(middle.canopy > 0 && middle.canopy < 1);
    assert.equal(middle.blooms, 0);
    assert.ok(getPlantLayers(0.9).blooms > 0);
    assert.deepEqual(getPlantLayers(1), { branches: 1, canopy: 1, blooms: 1 });
    assert.deepEqual(getPlantLayers(NaN), getPlantLayers(0));
});

test('the garden includes legacy and current focus sessions with valid dates and durations', () => {
    const now = new Date(2026, 10, 27, 12);
    const sessions = [
        { id: 'old', duration: 40, createdAt: new Date(2026, 10, 1).toISOString() },
        { id: 'recent', mode: 'Focus Session', duration: 25, createdAt: new Date(2026, 10, 25).toISOString() },
        { id: 'break', mode: 'Short Break', duration: 5, createdAt: now.toISOString() },
        { id: 'invalid', duration: 0, createdAt: now.toISOString() },
        { id: 'missing-date', duration: 30 },
    ];

    assert.deepEqual(getGardenSessions(sessions, 'all', now).map(({ id }) => id), ['recent', 'old']);
    assert.deepEqual(getGardenSessions(sessions, 'week', now).map(({ id }) => id), ['recent']);
});
