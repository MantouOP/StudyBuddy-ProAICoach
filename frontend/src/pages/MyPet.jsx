import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Timer } from 'lucide-react';
import StudyPet from '../components/StudyPet';
import useStudyPet from '../hooks/useStudyPet';
import { DEFAULT_PET, PET_NAME_MAX, PET_SPECIES, PET_STAGES, cleanPetName, formatPetHours, getPetGrowth, getSpecies, getStageName } from '../utils/studyPet';
import './my-pet.css';

const MOODS = [
    { mood: 'awake', title: 'Ready', note: 'Waits by the timer for your next session.' },
    { mood: 'study', title: 'Studying', note: 'Reads along while your focus timer runs.' },
    { mood: 'asleep', title: 'Napping', note: 'Rests on your days off. No guilt, ever.' },
];

export default function MyPet({ user }) {
    const { status, pet, hours, savePet } = useStudyPet(user?.uid);
    const [draft, setDraft] = useState(null);
    const [saving, setSaving] = useState(false);
    const [notice, setNotice] = useState(null);
    const nameId = useId();

    if (status === 'loading') {
        return <div className="my-pet"><p className="my-pet-loading" role="status">Loading your pet...</p></div>;
    }

    if (status === 'error') {
        return (
            <div className="my-pet">
                <h1>My Pet</h1>
                <p className="my-pet-loading" role="alert">Your pet could not load. Check your connection and refresh the page.</p>
            </div>
        );
    }

    const form = draft ?? pet ?? DEFAULT_PET;
    const species = getSpecies(form.species);
    const name = cleanPetName(form.name);
    const displayName = name || 'Your pet';
    const unchanged = Boolean(pet) && pet.species === form.species && pet.name === name;
    const growth = getPetGrowth(hours);
    const stageName = getStageName(form.species, growth.stage);
    const nextName = growth.nextStage ? getStageName(form.species, growth.nextStage).toLowerCase() : '';
    const percent = Math.round(growth.progress * 100);

    function change(update) {
        setDraft({ ...form, ...update });
        setNotice(null);
    }

    async function handleSubmit(event) {
        event.preventDefault();
        if (!name) {
            setNotice({ kind: 'error', text: 'Give your pet a name first.' });
            return;
        }
        setSaving(true);
        try {
            const saved = await savePet({ species: form.species, name });
            setDraft(null);
            setNotice({ kind: 'saved', text: pet ? `Saved. Say hi to ${saved.name}!` : `${saved.name} has moved into your garden!` });
        } catch {
            setNotice({ kind: 'error', text: 'Could not save your pet. Check your connection and try again.' });
        } finally {
            setSaving(false);
        }
    }

    let statusText = notice?.text ?? '';
    if (!notice && pet && !unchanged) statusText = 'You have unsaved changes.';

    return (
        <div className="my-pet">
            <header className="my-pet-hero">
                <div className="my-pet-hero-art">
                    <StudyPet species={form.species} stage={growth.stage} size={148} label={`${displayName}, a ${stageName.toLowerCase()}`} />
                </div>
                <div className="my-pet-hero-copy">
                    <h1>My Pet</h1>
                    <p className="my-pet-lead">Your study buddy grows a little every time you focus. It never gets sick or sad when you take a break.</p>
                    {pet ? (
                        <div className="my-pet-progress">
                            <p><strong>{displayName} · {stageName}</strong> <span>{hours.toFixed(1)} hrs focused</span></p>
                            {growth.nextAt && (
                                <div
                                    className="pet-growth-bar"
                                    role="progressbar"
                                    aria-label={`Growth towards ${nextName}`}
                                    aria-valuemin={0}
                                    aria-valuemax={100}
                                    aria-valuenow={percent}
                                >
                                    <span style={{ width: `${percent}%` }} />
                                </div>
                            )}
                            <p className="my-pet-note">
                                {growth.nextAt
                                    ? `${formatPetHours(growth.hoursToNext)} more focus until ${displayName} becomes a ${nextName}.`
                                    : `${displayName} is fully grown and wise.`}
                            </p>
                        </div>
                    ) : (
                        <p className="my-pet-note">Pick a pet and give it a name to bring it home.</p>
                    )}
                    <Link to="/pomodoro" className="btn-secondary my-pet-focus"><Timer size={18} aria-hidden="true" /> {pet ? `Focus with ${pet.name}` : 'Start focusing'}</Link>
                </div>
            </header>

            <form className="my-pet-section" onSubmit={handleSubmit}>
                <div className="my-pet-section-head">
                    <h2 id="my-pet-pick-heading">Pick a pet</h2>
                    <p className="my-pet-note">8 pets to choose from. They all grow the same way.</p>
                </div>
                <fieldset className="my-pet-species" aria-labelledby="my-pet-pick-heading">
                    {PET_SPECIES.map(option => (
                        <label key={option.id} className="my-pet-option">
                            <input
                                type="radio"
                                name="pet-species"
                                value={option.id}
                                checked={form.species === option.id}
                                onChange={() => change({ species: option.id })}
                            />
                            <span className="my-pet-option-card">
                                <span className="my-pet-chosen" aria-hidden="true"><Check size={14} strokeWidth={3} /></span>
                                <StudyPet species={option.id} stage={growth.stage} size={84} label="" />
                                <span className="my-pet-option-name">{option.label}</span>
                                <span className="my-pet-option-trait">{option.trait}</span>
                            </span>
                        </label>
                    ))}
                </fieldset>

                <div className="my-pet-name">
                    <label htmlFor={nameId}>Name your {species.label.toLowerCase()}</label>
                    <input
                        id={nameId}
                        className="input-field"
                        type="text"
                        value={form.name}
                        maxLength={PET_NAME_MAX}
                        autoComplete="off"
                        onChange={event => change({ name: event.target.value })}
                    />
                    <button type="submit" className="btn-primary" disabled={saving || unchanged}>
                        {saving ? 'Saving...' : pet ? 'Save changes' : `Bring ${displayName} home`}
                    </button>
                </div>
                <p className="my-pet-status" role="status" data-kind={notice?.kind}>{statusText}</p>
            </form>

            <section className="my-pet-section" aria-labelledby="my-pet-grow-heading">
                <div className="my-pet-section-head">
                    <h2 id="my-pet-grow-heading">How {displayName} grows</h2>
                    <p className="my-pet-note">Growth follows your total focus time.</p>
                </div>
                <ol className="my-pet-stages">
                    {PET_STAGES.map((item, index) => (
                        <li key={item.stage} aria-current={item.stage === growth.stage ? 'step' : undefined}>
                            {item.stage === growth.stage && <span className="my-pet-now">Now</span>}
                            <StudyPet species={form.species} stage={item.stage} size={56 + index * 16} label="" />
                            <span className="my-pet-stage-name">{getStageName(form.species, item.stage)}</span>
                            <span className="my-pet-stage-when">{item.note}</span>
                        </li>
                    ))}
                </ol>
            </section>

            <section className="my-pet-section" aria-labelledby="my-pet-mood-heading">
                <div className="my-pet-section-head">
                    <h2 id="my-pet-mood-heading">{displayName}’s moods</h2>
                    <p className="my-pet-note">Your pet reacts to what you are doing.</p>
                </div>
                <ul className="my-pet-moods">
                    {MOODS.map(({ mood, title, note }) => (
                        <li key={mood}>
                            <StudyPet species={form.species} stage={growth.stage} mood={mood} size={84} label="" />
                            <span><strong>{title}</strong><span>{note}</span></span>
                        </li>
                    ))}
                </ul>
            </section>
        </div>
    );
}
