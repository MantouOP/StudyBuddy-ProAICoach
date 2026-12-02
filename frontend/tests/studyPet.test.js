import assert from 'node:assert/strict';
import test from 'node:test';
import { PET_NAME_MAX, cleanPet, cleanPetName, formatPetHours, getPetGrowth, getSpecies, getStageName } from '../src/utils/studyPet.js';

test('pets grow at 10, 60 and 150 focus hours', () => {
    assert.equal(getPetGrowth(0).stage, 1);
    assert.equal(getPetGrowth(9.99).stage, 1);
    assert.equal(getPetGrowth(10).stage, 2);
    assert.equal(getPetGrowth(59.9).stage, 2);
    assert.equal(getPetGrowth(60).stage, 3);
    assert.equal(getPetGrowth(150).stage, 4);
    assert.equal(getPetGrowth(178.5).stage, 4);
});

test('growth reports progress towards the next stage', () => {
    assert.deepEqual(getPetGrowth(35), { stage: 2, hours: 35, nextStage: 3, nextAt: 60, hoursToNext: 25, progress: 0.5 });
    const wise = getPetGrowth(200);
    assert.equal(wise.nextAt, null);
    assert.equal(wise.hoursToNext, 0);
    assert.equal(wise.progress, 1);
});

test('missing or broken hour totals start a baby pet', () => {
    for (const value of [undefined, null, NaN, -5, 'abc', Infinity]) {
        const growth = getPetGrowth(value);
        assert.equal(growth.stage, 1, `value ${String(value)}`);
        assert.equal(growth.hours, 0);
    }
    assert.equal(getPetGrowth('12').stage, 2);
});

test('saved pets are checked before use', () => {
    assert.equal(cleanPet(null), null);
    assert.equal(cleanPet('cat'), null);
    assert.equal(cleanPet({ species: 'dragon', name: 'Ember' }), null);
    assert.deepEqual(cleanPet({ species: 'fox', name: '  Ember  ' }), { species: 'fox', name: 'Ember' });
    assert.deepEqual(cleanPet({ species: 'duck', name: '   ' }), { species: 'duck', name: 'Mochi' });
    assert.deepEqual(cleanPet({ species: 'panda' }), { species: 'panda', name: 'Mochi' });
});

test('pet names are tidied and kept short', () => {
    assert.equal(cleanPetName('  Biscuit \n  the\tdog '), 'Biscuit the dog');
    assert.equal(cleanPetName(`Bun${String.fromCharCode(0)}ny`), 'Bun ny');
    assert.equal(cleanPetName(42), '');
    assert.equal(Array.from(cleanPetName('🐱'.repeat(40))).length, PET_NAME_MAX);
    assert.equal(cleanPetName('x'.repeat(30)).length, PET_NAME_MAX);
});

test('stage names use each species baby word', () => {
    assert.equal(getStageName('cat', 1), 'Kitten');
    assert.equal(getStageName('fox', 1), 'Kit');
    assert.equal(getStageName('penguin', 3), 'Grown penguin');
    assert.equal(getStageName('bunny', 4), 'Wise bunny');
    assert.equal(getStageName('unknown', 2), 'Young cat');
    assert.equal(getSpecies('unknown').id, 'cat');
});

test('hours left read naturally', () => {
    assert.equal(formatPetHours(0.25), '15 min');
    assert.equal(formatPetHours(0.001), '1 min');
    assert.equal(formatPetHours(1), '1 hour');
    assert.equal(formatPetHours(22), '22 hours');
    assert.equal(formatPetHours(21.94), '22 hours');
    assert.equal(formatPetHours(2.31), '2.4 hours');
    assert.equal(formatPetHours(60 - 59.9), '6 min');
});
