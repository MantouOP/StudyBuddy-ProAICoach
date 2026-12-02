import assert from 'node:assert/strict';
import test from 'node:test';
import {
    createTimerAudio,
    loadTimerAlertPreferences,
    requestDesktopTimerAlerts,
    saveTimerAlertPreferences,
    showDesktopTimerAlert,
    TIMER_SOUNDS,
} from '../src/utils/timerAlerts.js';

test('timer alert choices are saved per account and unknown choices use the default chime', () => {
    const entries = new Map();
    const storage = { getItem: (k) => entries.get(k), setItem: (k, v) => entries.set(k, v) };
    assert.deepEqual(saveTimerAlertPreferences('alice', { sound: 'silent', desktop: true }, storage), { sound: 'silent', desktop: true });
    assert.deepEqual(loadTimerAlertPreferences('alice', storage), { sound: 'silent', desktop: true });
    assert.deepEqual(loadTimerAlertPreferences('bob', storage), { sound: 'classic', desktop: false });
    assert.deepEqual(saveTimerAlertPreferences('alice', { sound: '__proto__', desktop: 'true' }, storage), { sound: 'classic', desktop: false });
    assert.deepEqual(loadTimerAlertPreferences('alice', { getItem: () => '{bad json' }), { sound: 'classic', desktop: false });
});

test('audible choices schedule different chimes, while silent schedules nothing', async () => {
    const notes = [];
    const stopped = [];
    const context = {
        currentTime: 10,
        state: 'running',
        destination: {},
        createOscillator() {
            const note = {};
            return {
                frequency: { setValueAtTime(freq, time) { note.freq = freq; note.when = time; } },
                start() { notes.push(note); },
                stop(time) { if (time === undefined) stopped.push(note); },
                connect() {},
                disconnect() {},
            };
        },
        createGain() {
            return {
                gain: {
                    setValueAtTime() {},
                    linearRampToValueAtTime() {},
                    exponentialRampToValueAtTime() {},
                },
                connect() {},
                disconnect() {},
            };
        },
    };
    const audio = createTimerAudio(() => context);
    const patterns = new Set();
    for (const { id } of TIMER_SOUNDS.filter(({ id }) => id !== 'silent')) {
        notes.length = 0;
        assert.equal(await audio.preview(id), true);
        assert.ok(notes.length > 0);
        patterns.add(JSON.stringify(notes));
    }
    assert.equal(patterns.size, TIMER_SOUNDS.length - 1);
    notes.length = 0;
    assert.equal(audio.play('silent'), false);
    assert.deepEqual(notes, []);
    assert.ok(stopped.length > 0);
});

test('desktop alerts respect permission and safely handle unsupported delivery', async () => {
    let sent = 0;
    class StubNotification {
        static permission = 'default';
        static async requestPermission() { return 'granted'; }
        constructor() { sent += 1; }
    }

    assert.equal(showDesktopTimerAlert('Done', 'Time for a break', StubNotification), false);
    assert.equal(await requestDesktopTimerAlerts(StubNotification), 'granted');
    StubNotification.permission = 'granted';
    assert.equal(showDesktopTimerAlert('Done', 'Time for a break', StubNotification), true);
    assert.equal(sent, 1);
    class UnsupportedNotification extends StubNotification {
        constructor() { throw new TypeError('Not supported here'); }
    }
    assert.equal(showDesktopTimerAlert('Done', 'Time for a break', UnsupportedNotification), false);
});
