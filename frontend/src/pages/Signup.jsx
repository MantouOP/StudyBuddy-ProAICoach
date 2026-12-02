import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import AuthPage from '../components/AuthPage';
import { signInWithSocialProvider } from '../utils/socialSignIn';

const Signup = () => {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const sendWelcomeEmail = async ({ email: recipientEmail, username: recipientName }) => {
        if (!recipientEmail) return;
        try {
            await fetch('/api/send-welcome-email', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: recipientEmail, username: recipientName })
            });
        } catch (err) {
            console.warn('Welcome email could not be sent:', err);
        }
    };

    const handleEmailSignup = async (e) => {
        e.preventDefault();
        setError('');

        if (username.trim() === '') {
            return setError('Username is required');
        }

        setLoading(true);
        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);

            await setDoc(doc(db, 'users', userCredential.user.uid), {
                uid: userCredential.user.uid,
                username: username.trim(),
                email: userCredential.user.email,
                totalStudyHours: 0,
                friends: []
            }, { merge: true });

            sendWelcomeEmail({
                email: userCredential.user.email,
                username: username.trim()
            });

            navigate('/');
        } catch (err) {
            setError('Failed to create account: ' + err.message);
        }
        setLoading(false);
    };

    const handleSocialSignup = async (provider, providerName) => {
        setError('');
        setLoading(true);
        try {
            await signInWithSocialProvider(provider);
        } catch (err) {
            setError(`${providerName} sign-up failed: ` + err.message);
            setLoading(false);
        }
    };

    return (
        <AuthPage mode="signup" error={error} loading={loading} onSubmit={handleEmailSignup} onProvider={handleSocialSignup}>
            <label className="auth-field">
                <span>Username</span>
                <input type="text" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} required />
            </label>
            <label className="auth-field">
                <span>Email address</span>
                <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </label>
            <label className="auth-field">
                <span>Password <span>(at least 6 characters)</span></span>
                <input type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </label>
        </AuthPage>
    );
};

export default Signup;
