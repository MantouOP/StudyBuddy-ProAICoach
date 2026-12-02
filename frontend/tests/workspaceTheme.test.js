import assert from 'node:assert/strict';
import test from 'node:test';
import { loadWorkspaceTheme, saveWorkspaceTheme, syncStartupTheme, WORKSPACE_THEMES } from '../src/utils/workspaceTheme.js';

const createStorage = () => {
    const entries = new Map();
    return {
        getItem: (key) => entries.get(key),
        setItem: (key, value) => entries.set(key, value),
        removeItem: (key) => entries.delete(key),
    };
};

test('a saved workspace theme is restored only for that account', () => {
    const storage = createStorage();
    for (const { id } of WORKSPACE_THEMES) {
        assert.equal(saveWorkspaceTheme('first', id, storage), id);
        assert.equal(loadWorkspaceTheme('first', storage), id);
        assert.equal(loadWorkspaceTheme('second', storage), 'forest');
    }
});

test('the workspace inherits the existing timer colour preference', () => {
    const storage = createStorage();
    storage.setItem('pomodoroTheme:existing', 'iris');
    assert.equal(loadWorkspaceTheme('existing', storage), 'iris');
});

test('unrecognized theme preferences fall back to Forest', () => {
    assert.equal(loadWorkspaceTheme('first', { getItem: () => 'deleted-palette' }), 'forest');
    assert.equal(saveWorkspaceTheme('first', '__proto__', createStorage()), 'forest');
    assert.equal(loadWorkspaceTheme(undefined, createStorage()), 'forest');
});

test('a theme can still be selected when storage is unavailable', () => {
    const blockedStorage = {
        getItem() { throw new Error('Storage blocked'); },
        setItem() { throw new Error('Storage blocked'); },
    };
    assert.equal(loadWorkspaceTheme('first', blockedStorage), 'forest');
    assert.equal(saveWorkspaceTheme('first', 'rose', blockedStorage), 'rose');
});

test('startup paint uses the last palette and clears it on sign-out', () => {
    const storage = createStorage();
    const root = { dataset: {} };
    saveWorkspaceTheme('first', 'ocean', storage);
    syncStartupTheme('ocean', root, storage);

    assert.equal(root.dataset.studyTheme, 'ocean');
    assert.equal(storage.getItem('studybuddy:startup-theme'), 'ocean');
    syncStartupTheme(null, root, storage);
    assert.equal(root.dataset.studyTheme, undefined);
    assert.equal(storage.getItem('studybuddy:startup-theme'), undefined);
    assert.equal(loadWorkspaceTheme('first', storage), 'ocean');
});

test('startup paint falls back to Forest and works with storage blocked', () => {
    const root = { dataset: {} };
    const blockedStorage = { setItem() { throw new Error('Storage blocked'); } };
    syncStartupTheme('old-palette', root, blockedStorage);
    assert.equal(root.dataset.studyTheme, 'forest');
});
