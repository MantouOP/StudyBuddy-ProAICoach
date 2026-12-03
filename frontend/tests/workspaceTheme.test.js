import assert from 'node:assert/strict';
import test from 'node:test';
import { loadWorkspaceMode, loadWorkspaceTheme, resolveWorkspaceMode, saveWorkspaceMode, saveWorkspaceTheme, syncStartupMode, syncStartupTheme, WORKSPACE_MODES, WORKSPACE_THEMES } from '../src/utils/workspaceTheme.js';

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

test('light or dark is saved per account and starts as light', () => {
    const storage = createStorage();
    assert.equal(loadWorkspaceMode('first', storage), 'light');
    for (const { id } of WORKSPACE_MODES) {
        assert.equal(saveWorkspaceMode('first', id, storage), id);
        assert.equal(loadWorkspaceMode('first', storage), id);
        assert.equal(loadWorkspaceMode('second', storage), 'light');
    }
    assert.equal(saveWorkspaceMode('first', 'sepia', storage), 'light');
    assert.equal(loadWorkspaceMode('first', { getItem() { throw new Error('Storage blocked'); } }), 'light');
});

test('auto follows the device setting', () => {
    assert.equal(resolveWorkspaceMode('auto', true), 'dark');
    assert.equal(resolveWorkspaceMode('auto', false), 'light');
    assert.equal(resolveWorkspaceMode('dark', false), 'dark');
    assert.equal(resolveWorkspaceMode('light', true), 'light');
    assert.equal(resolveWorkspaceMode('unknown', true), 'light');
});

test('startup paint keeps the chosen mode and clears it on sign-out', () => {
    const storage = createStorage();
    const root = { dataset: {} };
    syncStartupMode('auto', true, root, storage);
    assert.equal(root.dataset.studyMode, 'dark');
    assert.equal(storage.getItem('studybuddy:startup-mode'), 'auto');
    syncStartupMode('light', true, root, storage);
    assert.equal(root.dataset.studyMode, 'light');
    syncStartupMode(null, false, root, storage);
    assert.equal(root.dataset.studyMode, undefined);
    assert.equal(storage.getItem('studybuddy:startup-mode'), undefined);
    syncStartupMode('dark', false, root, { setItem() { throw new Error('Storage blocked'); } });
    assert.equal(root.dataset.studyMode, 'dark');
});
