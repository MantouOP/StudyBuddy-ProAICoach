import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { auth, db } from '../firebase';
import AuthPage from '../components/AuthPage';
import { signInWithSocialProvider } from '../utils/socialSignIn';

const Login = () => {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            let emailToUse = email.trim();

            if (username.trim() !== '') {
                // If username is provided, look it up in Firestore
                const usersRef = collection(db, 'users');
                const q = query(usersRef, where('username', '==', username.trim()));
                const snapshot = await getDocs(q);

                if (snapshot.empty) {
                    setError('No account found with that username.');
                    setLoading(false);
                    return;
                }

                const fetchedEmail = snapshot.docs[0].data().email;
                if (emailToUse && emailToUse !== fetchedEmail) {
                    setError('The email provided does not match the username.');
                    setLoading(false);
                    return;
                }
                emailToUse = fetchedEmail;
            } else if (!emailToUse) {
                setError('Please provide either a Username or Email Address.');
                setLoading(false);
                return;
            }

            await signInWithEmailAndPassword(auth, emailToUse, password);
            navigate('/');
        } catch (err) {
            setError('Failed to sign in: ' + err.message);
        }
        setLoading(false);
    };

    const handleSocialSignIn = async (provider, providerName) => {
        setError('');
        setLoading(true);
        try {
            await signInWithSocialProvider(provider);
        } catch (err) {
            setError(`${providerName} sign-in failed: ` + err.message);
            setLoading(false);
        }
    };

    return (
        <AuthPage mode="login" error={error} loading={loading} onSubmit={handleLogin} onProvider={handleSocialSignIn}>
            <label className="auth-field">
                <span>Username <span>(optional)</span></span>
                <input type="text" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} />
            </label>
            <label className="auth-field">
                <span>Email address</span>
                <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </label>
            <label className="auth-field">
                <span>Password</span>
                <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </label>
        </AuthPage>
    );
};

export default Login;
