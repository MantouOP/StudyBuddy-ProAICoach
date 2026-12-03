// Focus-time ranks, shared by every page that shows one.
//
// `color` is the original colour code. It is stored in users' data as the key for
// unlocked and equipped avatar borders and for mailbox rewards, so it must never change.
// `ink` is for text and icons: dark enough to read on every light theme (at least 4.5:1).
// `inkDark` is the same for the dark workspace: light enough to read on every dark theme.
// `fill` is a mid-tone for progress bars and tinted backgrounds.
export const RANKS = [
    { title: 'Iron Novice', minHours: 0, icon: 'medal', color: '#57534e', ink: '#57534e', inkDark: '#d6d3d1', fill: '#78716c' },
    { title: 'Silver Scholar', minHours: 5, icon: 'medal', color: '#cbd5e1', ink: '#475569', inkDark: '#cbd5e1', fill: '#64748b' },
    { title: 'Gold Academic', minHours: 15, icon: 'trophy', color: '#fbbf24', ink: '#92400e', inkDark: '#fcd34d', fill: '#d97706' },
    { title: 'Platinum Prodigy', minHours: 30, icon: 'star', color: '#2dd4bf', ink: '#115e59', inkDark: '#5eead4', fill: '#0d9488' },
    { title: 'Diamond Researcher', minHours: 50, icon: 'star', color: '#38bdf8', ink: '#075985', inkDark: '#7dd3fc', fill: '#0284c7' },
    { title: 'Immortal Genius', minHours: 100, icon: 'crown', color: '#e11d48', ink: '#9f1239', inkDark: '#fda4af', fill: '#e11d48' },
    { title: 'Radiant Polymath', minHours: 150, icon: 'crown', color: '#fef08a', ink: '#854d0e', inkDark: '#fde047', fill: '#ca8a04' },
    { title: 'Transcendent Luminary', minHours: 250, icon: 'crown', color: '#c084fc', ink: '#6b21a8', inkDark: '#d8b4fe', fill: '#9333ea' },
];

// A CSS colour that picks `ink` or `inkDark` from the workspace's light or dark color-scheme.
export const rankInk = (rank) => `light-dark(${rank.ink}, ${rank.inkDark})`;

export function getRank(hours) {
    const total = Number.parseFloat(hours);
    const safeHours = Number.isFinite(total) ? total : 0;
    let index = 0;
    RANKS.forEach((rank, i) => {
        if (safeHours >= rank.minHours) index = i;
    });
    const next = RANKS[index + 1];
    return { ...RANKS[index], nextAt: next ? next.minHours : null };
}

// The hour range a rank covers, e.g. "15 - 29 hrs" or "250+ hrs".
export function rankHoursLabel(rank) {
    const index = RANKS.findIndex(({ title }) => title === rank.title);
    const next = RANKS[index + 1];
    return next ? `${rank.minHours} - ${next.minHours - 1} hrs` : `${rank.minHours}+ hrs`;
}

// Every rank above Iron Novice unlocks an avatar border, keyed by the rank's `color`.
export const RANK_BORDER_REWARDS = RANKS.slice(1).map(({ title, color, minHours }) => ({ title, color, unlockAt: minHours }));

// All borders a user can pick from, including Iron Novice's.
export const ALL_RANK_BORDERS = RANKS.map(({ title, color, minHours }) => ({ title, color, unlockAt: minHours }));
