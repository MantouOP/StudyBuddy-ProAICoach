import { signInWithPopup, signInWithRedirect } from 'firebase/auth';
import { collection, doc, getDoc, getDocs, query, setDoc, where } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { usePopupForHost } from './authOrigin';

async function findPreviousProfile(user) {
    if (!user.email) return null;
    const profiles = await getDocs(query(collection(db, 'users'), where('email', '==', user.email)));
    let previous = null;
    for (const profile of profiles.docs) {
        if (profile.id === user.uid) continue;
        const data = profile.data();
        if (!previous || (data.totalStudyHours || 0) > (previous.data.totalStudyHours || 0)) {
            previous = { id: profile.id, data };
        }
    }
    return previous;
}

export async function ensureSocialProfile(user) {
    const profile = doc(db, 'users', user.uid);
    if ((await getDoc(profile)).exists()) return;

    const previous = await findPreviousProfile(user);
    if (previous) {
        await setDoc(profile, {
            ...previous.data,
            uid: user.uid,
            email: user.email || previous.data.email || '',
            username: previous.data.username || user.displayName || user.email?.split('@')[0] || 'StudyBuddy',
            photoURL: user.photoURL || previous.data.photoURL || '',
            recoveredFromUid: previous.id,
            recoveredAt: new Date().toISOString(),
        }, { merge: true });
        return;
    }

    await setDoc(profile, {
        uid: user.uid,
        username: user.displayName || user.email?.split('@')[0] || `user_${user.uid.slice(0, 6)}`,
        email: user.email || '',
        photoURL: user.photoURL || '',
        totalStudyHours: 0,
        friends: [],
    }, { merge: true });
}

export async function signInWithSocialProvider(provider) {
    if (usePopupForHost(window.location.hostname)) {
        const result = await signInWithPopup(auth, provider);
        await ensureSocialProfile(result.user);
    } else {
        await signInWithRedirect(auth, provider);
    }
}
