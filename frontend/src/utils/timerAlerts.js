export const TIMER_SOUNDS = [
    { id: 'classic', label: 'Classic chime' },
    { id: 'soft', label: 'Soft chime' },
    { id: 'bell', label: 'Bright bell' },
    { id: 'digital', label: 'Digital beeps' },
    { id: 'silent', label: 'No sound' },
];

const CHIMES = {
    classic: { wave: 'sine', volume: 0.25, notes: [[1174.66, 0, 0.9], [880, 0.3, 1.15]] },
    soft: { wave: 'sine', volume: 0.17, notes: [[523.25, 0, 0.55], [659.25, 0.2, 0.55], [783.99, 0.4, 0.7]] },
    bell: { wave: 'triangle', volume: 0.18, notes: [[1046.5, 0, 0.8], [1318.51, 0.13, 0.95], [1567.98, 0.26, 1]] },
    digital: { wave: 'square', volume: 0.065, notes: [[784, 0, 0.13], [784, 0.19, 0.13], [1046.5, 0.38, 0.2]] },
};

const preferenceKey = (userId) => `studybuddy:timer-alerts:${userId}`;
const normalizePreferences = (value) => ({
    sound: TIMER_SOUNDS.some(({ id }) => id === value?.sound) ? value.sound : 'classic',
    desktop: value?.desktop === true,
});

export function loadTimerAlertPreferences(userId, storage) {
    try {
        if (userId) return normalizePreferences(JSON.parse((storage ?? globalThis.localStorage).getItem(preferenceKey(userId)) ?? 'null'));
    } catch {
        // Invalid or unavailable storage uses the default alert.
    }
    return normalizePreferences(null);
}

export function saveTimerAlertPreferences(userId, value, storage) {
    const preferences = normalizePreferences(value);
    try {
        if (userId) (storage ?? globalThis.localStorage).setItem(preferenceKey(userId), JSON.stringify(preferences));
    } catch {
        // The alert choice still applies for this visit.
    }
    return preferences;
}

function openAudioContext() {
    const AudioContext = globalThis.AudioContext || globalThis.webkitAudioContext;
    return AudioContext ? new AudioContext() : null;
}

export function createTimerAudio(openContext = openAudioContext) {
    let context = null;
    let version = 0;
    const voices = new Set();

    function stop() {
        version += 1;
        for (const oscillator of voices) {
            try { oscillator.stop(); } catch { /* The note may have already ended. */ }
        }
        voices.clear();
    }

    async function unlock() {
        try {
            const audio = context ??= openContext();
            if (audio && audio.state !== 'running') await audio.resume();
            return context === audio && audio?.state === 'running';
        } catch {
            return false;
        }
    }

    function play(sound) {
        stop();
        if (context?.state !== 'running' || !Object.hasOwn(CHIMES, sound)) return false;
        const { wave, volume, notes } = CHIMES[sound];
        const now = context.currentTime;

        try {
            for (const [frequency, offset, duration] of notes) {
                const start = now + offset;
                const end = start + duration;
                const oscillator = context.createOscillator();
                const envelope = context.createGain();
                oscillator.type = wave;
                oscillator.frequency.setValueAtTime(frequency, start);
                envelope.gain.setValueAtTime(0.0001, start);
                envelope.gain.linearRampToValueAtTime(volume, start + 0.025);
                envelope.gain.exponentialRampToValueAtTime(0.0001, end);
                oscillator.connect(envelope);
                envelope.connect(context.destination);
                oscillator.onended = () => {
                    voices.delete(oscillator);
                    oscillator.disconnect();
                    envelope.disconnect();
                };
                voices.add(oscillator);
                oscillator.start(start);
                oscillator.stop(end);
            }
            return true;
        } catch {
            stop();
            return false;
        }
    }

    async function preview(sound) {
        stop();
        if (!Object.hasOwn(CHIMES, sound)) return false;
        const pending = version;
        return await unlock() && pending === version && play(sound);
    }

    function dispose() {
        stop();
        const audio = context;
        context = null;
        if (audio && audio.state !== 'closed') void audio.close().catch(() => {});
    }

    return { unlock, play, preview, stop, dispose };
}

export async function requestDesktopTimerAlerts(Notifications = globalThis.Notification) {
    if (!Notifications?.requestPermission) return 'unsupported';
    try {
        return Notifications.permission === 'default'
            ? await Notifications.requestPermission()
            : Notifications.permission;
    } catch {
        return 'unsupported';
    }
}

export function showDesktopTimerAlert(title, body, Notifications = globalThis.Notification) {
    if (Notifications?.permission !== 'granted') return false;
    try {
        new Notifications(title, { body, icon: '/studybuddy-mark.svg', tag: 'studybuddy-timer', silent: true });
        return true;
    } catch {
        return false;
    }
}
