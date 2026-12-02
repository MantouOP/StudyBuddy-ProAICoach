import { useCallback, useEffect, useState } from 'react';
import { doc, onSnapshot, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { cleanPet } from '../utils/studyPet';

// Live view of the signed-in person's pet and focus hours from users/{uid}.
export default function useStudyPet(userId) {
    const [state, setState] = useState({ status: 'loading', pet: null, hours: 0 });

    useEffect(() => {
        if (!userId) return undefined;
        return onSnapshot(
            doc(db, 'users', userId),
            (snapshot) => {
                const data = snapshot.data() ?? {};
                setState({ status: 'ready', pet: cleanPet(data.pet), hours: Number(data.totalStudyHours) || 0 });
            },
            (error) => {
                console.error('Could not load study pet', error);
                setState(previous => ({ ...previous, status: 'error' }));
            }
        );
    }, [userId]);

    const savePet = useCallback(async (choice) => {
        const pet = cleanPet(choice);
        if (!userId || !pet) throw new Error('Pick a pet first.');
        await updateDoc(doc(db, 'users', userId), {
            pet: { ...pet, updatedAt: new Date().toISOString() },
        });
        return pet;
    }, [userId]);

    return { ...state, savePet };
}
