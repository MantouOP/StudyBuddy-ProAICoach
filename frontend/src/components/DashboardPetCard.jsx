import { Link } from 'react-router-dom';
import { ArrowRight, PawPrint, Timer } from 'lucide-react';
import StudyPet from './StudyPet';
import useStudyPet from '../hooks/useStudyPet';
import { formatPetHours, getPetGrowth, getStageName } from '../utils/studyPet';
import './study-pet.css';

export default function DashboardPetCard({ userId }) {
    const { status, pet, hours } = useStudyPet(userId);

    if (status === 'loading') {
        return <section className="pet-card" aria-busy="true" aria-label="Your study buddy" />;
    }

    if (status === 'error') return null;

    if (!pet) {
        return (
            <section className="pet-card" aria-labelledby="pet-card-heading">
                <div className="pet-card-art"><StudyPet species="cat" stage={1} size={104} label="" /></div>
                <div className="pet-card-copy">
                    <p className="pet-card-kicker">New: study buddies</p>
                    <h2 id="pet-card-heading">Meet your study buddy</h2>
                    <p className="pet-card-note">Pick a pet that grows a little every time you focus.</p>
                    <div className="pet-card-actions">
                        <Link to="/pet" className="btn-primary"><PawPrint size={18} aria-hidden="true" /> Choose a pet</Link>
                    </div>
                </div>
            </section>
        );
    }

    const growth = getPetGrowth(hours);
    const stageName = getStageName(pet.species, growth.stage);
    const percent = Math.round(growth.progress * 100);
    const nextName = growth.nextStage ? getStageName(pet.species, growth.nextStage).toLowerCase() : '';

    return (
        <section className="pet-card" aria-labelledby="pet-card-heading">
            <div className="pet-card-art"><StudyPet species={pet.species} stage={growth.stage} size={112} label="" /></div>
            <div className="pet-card-copy">
                <p className="pet-card-kicker">Your study buddy</p>
                <h2 id="pet-card-heading">{pet.name} · {stageName}</h2>
                <p className="pet-card-note">
                    {growth.nextAt
                        ? `${formatPetHours(growth.hoursToNext)} more focus and ${pet.name} grows into a ${nextName}.`
                        : `${pet.name} is fully grown and wise. Thank you for all that focus!`}
                </p>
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
                <div className="pet-card-actions">
                    <Link to="/pomodoro" className="btn-primary"><Timer size={18} aria-hidden="true" /> Focus with {pet.name}</Link>
                    <Link to="/pet" className="btn-secondary">Visit {pet.name} <ArrowRight size={16} aria-hidden="true" /></Link>
                </div>
            </div>
        </section>
    );
}
