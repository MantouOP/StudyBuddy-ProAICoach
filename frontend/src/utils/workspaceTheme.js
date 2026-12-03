export const WORKSPACE_THEMES = [
    { id: 'forest', label: 'Forest' },
    { id: 'ocean', label: 'Ocean' },
    { id: 'iris', label: 'Iris' },
    { id: 'rose', label: 'Rose' },
    { id: 'amber', label: 'Amber' },
];

const DEFAULT_THEME = 'forest';
const STARTUP_THEME_KEY = 'studybuddy:startup-theme';
// Preserve preferences saved before themes applied to the workspace.
const storageKey = (userId) => `pomodoroTheme:${userId}`;
const validTheme = (theme) => WORKSPACE_THEMES.some(({ id }) => id === theme) ? theme : DEFAULT_THEME;

export function loadWorkspaceTheme(userId, storage) {
    if (!userId) return DEFAULT_THEME;
    try {
        return validTheme((storage ?? globalThis.localStorage).getItem(storageKey(userId)));
    } catch {
        return DEFAULT_THEME;
    }
}

export function saveWorkspaceTheme(userId, theme, storage) {
    const selected = validTheme(theme);
    try {
        if (userId) (storage ?? globalThis.localStorage).setItem(storageKey(userId), selected);
    } catch {
        // Keep the user's current selection even when browser storage is unavailable.
    }
    return selected;
}

export function syncStartupTheme(theme, root = document.documentElement, storage) {
    const palette = theme == null ? null : validTheme(theme);
    if (palette) root.dataset.studyTheme = palette;
    else delete root.dataset.studyTheme;

    try {
        const browserStorage = storage ?? globalThis.localStorage;
        if (palette) browserStorage.setItem(STARTUP_THEME_KEY, palette);
        else browserStorage.removeItem(STARTUP_THEME_KEY);
    } catch {
        // The current page can still use the selected palette.
    }
}

// Light or dark, chosen separately from the colour palette. Auto follows the device setting.
export const WORKSPACE_MODES = [
    { id: 'light', label: 'Light' },
    { id: 'dark', label: 'Dark' },
    { id: 'auto', label: 'Auto' },
];

const DEFAULT_MODE = 'light';
const STARTUP_MODE_KEY = 'studybuddy:startup-mode';
const modeKey = (userId) => `studybuddy:mode:${userId}`;
const validMode = (mode) => WORKSPACE_MODES.some(({ id }) => id === mode) ? mode : DEFAULT_MODE;

export function loadWorkspaceMode(userId, storage) {
    if (!userId) return DEFAULT_MODE;
    try {
        return validMode((storage ?? globalThis.localStorage).getItem(modeKey(userId)));
    } catch {
        return DEFAULT_MODE;
    }
}

export function saveWorkspaceMode(userId, mode, storage) {
    const selected = validMode(mode);
    try {
        if (userId) (storage ?? globalThis.localStorage).setItem(modeKey(userId), selected);
    } catch {
        // Keep the user's current selection even when browser storage is unavailable.
    }
    return selected;
}

// The mode the page should actually paint: 'light' or 'dark'.
export function resolveWorkspaceMode(mode, prefersDark) {
    const selected = validMode(mode);
    if (selected === 'auto') return prefersDark ? 'dark' : 'light';
    return selected;
}

// Mirrors syncStartupTheme so index.html can paint the right brightness before React loads.
export function syncStartupMode(mode, prefersDark, root = document.documentElement, storage) {
    if (mode == null) delete root.dataset.studyMode;
    else root.dataset.studyMode = resolveWorkspaceMode(mode, prefersDark);

    try {
        const browserStorage = storage ?? globalThis.localStorage;
        if (mode == null) browserStorage.removeItem(STARTUP_MODE_KEY);
        else browserStorage.setItem(STARTUP_MODE_KEY, validMode(mode));
    } catch {
        // The current page can still use the selected mode.
    }
}
