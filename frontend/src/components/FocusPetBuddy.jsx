import { Link } from 'react-router-dom';
import StudyPet from './StudyPet';
import useStudyPet from '../hooks/useStudyPet';
import { getPetGrowth } from '../utils/studyPet';
import './study-pet.css';

// Keeps the person company on the focus timer. studying: a focus session is running.
// onBreak: a break is running.
export default function FocusPetBuddy({ userId, studying = false, onBreak = false, size = 72 }) {
    const { status, pet, hours } = useStudyPet(userId);

    if (status !== 'ready') return null;

    if (!pet) {
        return (
            <p className="focus-pet focus-pet--empty">
                <Link to="/pet">Pick a study buddy</Link> to keep you company while you focus.
            </p>
        );
    }

    const { stage } = getPetGrowth(hours);
    const caption = studying
        ? `${pet.name} is studying with you.`
        : onBreak
            ? `Break time. ${pet.name} is having a stretch.`
            : `${pet.name} is ready when you are.`;

    return (
        <div className="focus-pet">
            <StudyPet species={pet.species} stage={stage} mood={studying ? 'study' : 'awake'} size={size} label="" />
            <p>{caption}</p>
        </div>
    );
}
