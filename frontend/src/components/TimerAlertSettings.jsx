import { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { requestDesktopTimerAlerts, TIMER_SOUNDS } from '../utils/timerAlerts';

export default function TimerAlertSettings({ preferences, onChange, onPreview }) {
    const [pending, setPending] = useState(false);
    const [permissionMessage, setPermissionMessage] = useState('');
    const desktopSupported = typeof globalThis.Notification?.requestPermission === 'function';

    async function changeDesktopAlerts(enabled) {
        setPermissionMessage('');
        if (!enabled) {
            onChange({ desktop: false });
            return;
        }

        setPending(true);
        const permission = await requestDesktopTimerAlerts();
        setPending(false);
        onChange({ desktop: permission === 'granted' });
        if (permission !== 'granted') {
            setPermissionMessage(permission === 'denied'
                ? 'Desktop notifications are blocked in your browser.'
                : 'Desktop notifications were not enabled.');
        }
    }

    return (
        <fieldset className="focus-alert-settings">
            <legend>Completion alerts</legend>
            <label htmlFor="timer-alarm-sound">Alarm sound</label>
            <div className="focus-alert-sound">
                <select
                    id="timer-alarm-sound"
                    className="input-field"
                    value={preferences.sound}
                    onChange={(event) => onChange({ sound: event.target.value })}
                >
                    {TIMER_SOUNDS.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
                </select>
                <button
                    type="button"
                    className="btn-secondary"
                    onClick={onPreview}
                    disabled={preferences.sound === 'silent'}
                    title="Preview alarm sound"
                    aria-label="Preview alarm sound"
                >
                    <Volume2 size={19} aria-hidden="true" />
                </button>
            </div>
            <label className="focus-alert-desktop">
                <input
                    type="checkbox"
                    checked={desktopSupported && preferences.desktop}
                    onChange={(event) => void changeDesktopAlerts(event.target.checked)}
                    disabled={pending || !desktopSupported}
                />
                Desktop notifications
            </label>
            {(!desktopSupported || permissionMessage) && (
                <p className="focus-alert-status" role="status">
                    {permissionMessage || 'Desktop notifications are unavailable in this browser.'}
                </p>
            )}
        </fieldset>
    );
}
