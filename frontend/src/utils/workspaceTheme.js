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
