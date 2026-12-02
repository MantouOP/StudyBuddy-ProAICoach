import { useMemo, useState } from 'react';
import { Sprout } from 'lucide-react';
import FocusPlant from './FocusPlant';
import { getGardenSessions } from '../utils/focusGarden';

const PAGE_SIZE = 12;

export default function FocusGarden({ sessions, historyStatus }) {
    const [range, setRange] = useState('all');
    const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
    const garden = useMemo(() => getGardenSessions(sessions, range), [sessions, range]);
    const totalMinutes = garden.reduce((sum, session) => sum + session.duration, 0);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = Math.round(totalMinutes % 60);

    function changeRange(nextRange) {
        setRange(nextRange);
        setVisibleCount(PAGE_SIZE);
    }

    return (
        <section className="focus-garden" aria-labelledby="focus-garden-heading">
            <div className="focus-garden-header">
                <div>
                    <h2 id="focus-garden-heading"><Sprout size={22} aria-hidden="true" /> Focus Garden</h2>
                    {historyStatus === 'ready' && (
                        <p>{garden.length} {garden.length === 1 ? 'plant' : 'plants'} <span aria-hidden="true">&middot;</span> {hours > 0 && `${hours}h `}{minutes}m focused</p>
                    )}
                </div>
                <div className="focus-garden-filters" role="group" aria-label="Garden date range">
                    <button type="button" aria-pressed={range === 'week'} onClick={() => changeRange('week')}>Last 7 days</button>
                    <button type="button" aria-pressed={range === 'all'} onClick={() => changeRange('all')}>All time</button>
                </div>
            </div>

            {historyStatus === 'loading' && <p className="focus-garden-empty" role="status">Loading your garden...</p>}
            {historyStatus === 'error' && <p className="focus-garden-empty" role="status">Your garden could not load. Reopen the Focus Timer to try again.</p>}
            {historyStatus === 'ready' && garden.length === 0 && (
                <p className="focus-garden-empty">{range === 'week' ? 'No focus sessions in the last 7 days.' : 'Your first completed focus session will appear here.'}</p>
            )}
            {garden.length > 0 && (
                <ul className="focus-garden-plants" aria-label="Plants from completed focus sessions">
                    {garden.slice(0, visibleCount).map(({ id, date, duration }) => (
                        <li key={id}>
                            <FocusPlant minutes={duration} variety={duration >= 50 ? 2 : duration >= 25 ? 1 : 0} />
                            <strong>{duration} min</strong>
                            <time dateTime={date.toISOString()}>{date.toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}</time>
                        </li>
                    ))}
                </ul>
            )}
            {garden.length > visibleCount && (
                <button className="focus-garden-more" type="button" onClick={() => setVisibleCount(count => count + PAGE_SIZE)}>Show more plants</button>
            )}
        </section>
    );
}
