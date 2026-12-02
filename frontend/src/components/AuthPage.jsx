import { Github } from 'lucide-react';
import { Link } from 'react-router-dom';
import { githubProvider, googleProvider } from '../firebase';
import './auth-page.css';

const providers = [
    {
        name: 'Google',
        provider: googleProvider,
        icon: <img src="https://www.google.com/favicon.ico" alt="" width="18" height="18" />,
    },
    {
        name: 'GitHub',
        provider: githubProvider,
        icon: <Github size={18} aria-hidden="true" />,
    },
];

export default function AuthPage({ mode, error, loading, onSubmit, onProvider, children }) {
    const signingUp = mode === 'signup';
    const action = signingUp ? 'Sign up' : 'Sign in';

    return (
        <div className="study-home auth-page">
            <header className="home-header">
                <div className="home-bound home-nav">
                    <Link to="/" className="home-brand"><span className="studybuddy-mark" aria-hidden="true" /> StudyBuddy</Link>
                </div>
            </header>
            <main className="auth-main">
                <img className="auth-backdrop" src="/study-garden.jpg" alt="" fetchPriority="high" />
                <div className="home-bound auth-main-inner">
                    <section className="auth-panel liquid-glass" aria-labelledby="auth-title">
                        <h1 id="auth-title">{signingUp ? 'Join StudyBuddy' : 'Welcome back'}</h1>
                        {error && <p role="alert" className="auth-error">{error}</p>}
                        <form className="auth-form" onSubmit={onSubmit} aria-busy={loading}>
                            <div className="auth-fields">{children}</div>
                            <button type="submit" className="home-action home-action--dark auth-submit" disabled={loading}>
                                {loading ? (signingUp ? 'Creating account...' : 'Signing in...') : action}
                            </button>
                            <p className="auth-divider">or</p>
                            <div className="auth-providers">
                                {providers.map(({ name, provider, icon }) => (
                                    <button
                                        key={name}
                                        type="button"
                                        className="auth-provider"
                                        disabled={loading}
                                        onClick={() => onProvider(provider, name)}
                                    >
                                        {icon}
                                        {action} with {name}
                                    </button>
                                ))}
                            </div>
                        </form>
                        <p className="auth-switch">
                            {signingUp ? 'Already have an account?' : "Don't have an account?"}{' '}
                            <Link to={signingUp ? '/login' : '/signup'}>{signingUp ? 'Sign in' : 'Sign up'}</Link>
                        </p>
                    </section>
                </div>
            </main>
        </div>
    );
}
