import { useEffect, useState } from 'react';
import { ArrowDown, ArrowRight, BookOpen, Play, RotateCcw, Sprout, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import FocusPlant from '../components/FocusPlant';
import './home.css';

const DEMO_SECONDS = 10;

function GardenPreview() {
    const [remaining, setRemaining] = useState(DEMO_SECONDS);
    const [endsAt, setEndsAt] = useState(null);

    useEffect(() => {
        if (endsAt === null) return;
        const timer = window.setInterval(() => {
            const next = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
            setRemaining(next);
            if (next === 0) setEndsAt(null);
        }, 100);
        return () => window.clearInterval(timer);
    }, [endsAt]);

    function startPreview() {
        setRemaining(DEMO_SECONDS);
        setEndsAt(Date.now() + DEMO_SECONDS * 1000);
    }

    return (
        <section id="garden-preview" className="home-preview" aria-labelledby="preview-heading">
            <div className="home-bound home-preview-inner">
                <div className="home-preview-copy">
                    <h2 id="preview-heading">Try the Focus Garden</h2>
                    <p>In a real session, every minute brings your plant closer to its full size. Try a ten-second session here.</p>
                    <Link className="home-text-link" to="/signup">Create your garden <ArrowRight size={18} aria-hidden="true" /></Link>
                </div>
                <div className="home-demo">
                    <FocusPlant progress={(DEMO_SECONDS - remaining) / DEMO_SECONDS} variety={1} />
                    <span className="home-demo-time">00:{String(remaining).padStart(2, '0')}</span>
                    <p aria-live="polite">{remaining === 0 ? 'Your plant is fully grown.' : 'Focus preview'}</p>
                    <button type="button" className="home-action home-action--dark" onClick={startPreview} disabled={endsAt !== null}>
                        {remaining === 0 ? <RotateCcw size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}
                        {endsAt !== null ? 'Growing...' : remaining === 0 ? 'Try again' : 'Start preview'}
                    </button>
                </div>
            </div>
        </section>
    );
}

export default function Home() {
    return (
        <div className="study-home">
            <header className="home-header">
                <nav className="home-bound home-nav" aria-label="Main navigation">
                    <Link to="/" className="home-brand"><span className="studybuddy-mark" aria-hidden="true" /> StudyBuddy</Link>
                    <a href="#garden-preview" className="home-nav-preview">Focus Garden</a>
                    <Link className="home-nav-login" to="/login">Sign in <ArrowRight size={16} aria-hidden="true" /></Link>
                </nav>
            </header>

            <main>
                <section className="home-hero" aria-labelledby="home-heading">
                    <img className="home-hero-art" src="/study-garden.jpg" alt="" fetchPriority="high" />
                    <div className="home-bound home-hero-inner">
                        <h1 id="home-heading">StudyBuddy</h1>
                        <p className="home-tagline">Grow a garden with every study session.</p>
                        <p className="home-intro">Set a focus timer, study with friends, and see your progress take root.</p>
                        <div className="home-hero-actions">
                            <Link className="home-action" to="/signup">Start studying <ArrowRight size={18} aria-hidden="true" /></Link>
                            <a href="#garden-preview" className="home-hero-link">Try the timer <ArrowDown size={17} aria-hidden="true" /></a>
                        </div>
                    </div>
                </section>

                <section className="home-steps" aria-labelledby="home-steps-heading">
                    <div className="home-bound">
                        <h2 id="home-steps-heading">Make time to focus</h2>
                        <div className="home-steps-grid">
                            <div><Sprout size={26} aria-hidden="true" /><h3>Grow your garden</h3><p>Complete a focus session and add a plant to your garden.</p></div>
                            <div><Users size={26} aria-hidden="true" /><h3>Study together</h3><p>Invite a friend to a focus room and share one timer.</p></div>
                            <div><BookOpen size={26} aria-hidden="true" /><h3>Pick what to study</h3><p>Build an AI study plan and test what you remember with a quiz.</p></div>
                        </div>
                    </div>
                </section>

                <GardenPreview />
            </main>

            <footer className="home-footer">
                <div className="home-bound home-footer-inner">
                    <Link to="/" className="home-brand"><span className="studybuddy-mark" aria-hidden="true" /> StudyBuddy</Link>
                    <Link to="/login">Sign in</Link>
                    <Link to="/signup">Create an account</Link>
                </div>
            </footer>
        </div>
    );
}
