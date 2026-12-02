export function getGrowthProgress(duration, remaining) {
    if (!Number.isFinite(duration) || duration <= 0 || !Number.isFinite(remaining)) return 0;
    return Math.min(1, Math.max(0, (duration - remaining) / duration));
}

export function getGardenSessions(sessions, range, now = new Date()) {
    const weekStart = new Date(now);
    weekStart.setHours(0, 0, 0, 0);
    weekStart.setDate(weekStart.getDate() - 6);

    return sessions
        .filter(({ mode, duration }) => (!mode || mode === 'Focus Session') && Number.isFinite(duration) && duration > 0)
        .map(session => ({ ...session, date: session.createdAt?.toDate?.() ?? new Date(session.createdAt ?? NaN) }))
        .filter(({ date }) => Number.isFinite(date.getTime()) && date <= now && (range !== 'week' || date >= weekStart))
        .sort((first, second) => second.date - first.date);
}
