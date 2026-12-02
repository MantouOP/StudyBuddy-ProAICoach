export function getGrowthProgress(duration, remaining) {
    if (!Number.isFinite(duration) || duration <= 0 || !Number.isFinite(remaining)) return 0;
    return Math.min(1, Math.max(0, (duration - remaining) / duration));
}

export function getPlantScale(minutes, progress = 1) {
    const duration = Number.isFinite(minutes) ? Math.min(180, Math.max(1, minutes)) : 25;
    const elapsed = Number.isFinite(progress) ? Math.min(1, Math.max(0, progress)) : 0;
    const durationFactor = Math.sqrt(duration / 180);
    const sprout = 0.28 + 0.44 * durationFactor;
    const mature = 0.54 + 0.46 * durationFactor;
    return sprout + (mature - sprout) * elapsed;
}

export function getPlantLayers(progress) {
    const elapsed = Number.isFinite(progress) ? progress : 0;
    const unfold = (start, end) => Math.min(1, Math.max(0, (elapsed - start) / (end - start)));
    return {
        branches: unfold(0.04, 0.36),
        canopy: unfold(0.26, 0.8),
        blooms: unfold(0.78, 1),
    };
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
