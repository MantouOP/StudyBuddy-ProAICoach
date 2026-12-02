import assert from 'node:assert/strict';
import test from 'node:test';
import { getGardenSessions, getGrowthProgress } from '../src/utils/focusGarden.js';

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
