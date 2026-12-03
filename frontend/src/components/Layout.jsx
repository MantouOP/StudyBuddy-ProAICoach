import React, { useLayoutEffect, useState, useSyncExternalStore } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Calendar, BrainCircuit, Sprout, PawPrint, LogOut, Trophy, User, Users, Palette, Sun, Moon, SunMoon } from 'lucide-react';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';
import {
    loadWorkspaceMode, loadWorkspaceTheme, resolveWorkspaceMode, saveWorkspaceMode, saveWorkspaceTheme,
    syncStartupMode, syncStartupTheme, WORKSPACE_MODES, WORKSPACE_THEMES,
} from '../utils/workspaceTheme';
import './workspace.css';

const MODE_ICONS = { light: Sun, dark: Moon, auto: SunMoon };
const MODE_HINTS = { light: 'Light', dark: 'Dark', auto: 'Match your device' };

// Whether the device is set to dark, kept current while Auto is on.
const DARK_QUERY = '(prefers-color-scheme: dark)';
const subscribeToDeviceMode = (onChange) => {
    const query = globalThis.matchMedia?.(DARK_QUERY);
    query?.addEventListener('change', onChange);
    return () => query?.removeEventListener('change', onChange);
};
const devicePrefersDark = () => globalThis.matchMedia?.(DARK_QUERY).matches ?? false;

const Layout = ({ userId }) => {
    const navigate = useNavigate();
    const [theme, setTheme] = useState(() => loadWorkspaceTheme(userId));
    const changeTheme = (id) => setTheme(saveWorkspaceTheme(userId, id));
    const [mode, setMode] = useState(() => loadWorkspaceMode(userId));
    const changeMode = (id) => setMode(saveWorkspaceMode(userId, id));
    const prefersDark = useSyncExternalStore(subscribeToDeviceMode, devicePrefersDark, () => false);
    const paintedMode = resolveWorkspaceMode(mode, prefersDark);

    useLayoutEffect(() => {
        syncStartupTheme(theme);
    }, [theme]);

    useLayoutEffect(() => {
        syncStartupMode(mode, prefersDark);
    }, [mode, prefersDark]);

    const handleLogout = async () => {
        await signOut(auth);
        navigate('/login');
    };

    return (
        <div className="app-container study-workspace" data-study-theme={theme} data-study-mode={paintedMode}>
            <aside className="sidebar liquid-glass">
                <header className="workspace-sidebar-header">
                    <NavLink to="/" end className="workspace-brand">
                        <span className="studybuddy-mark" aria-hidden="true" /> StudyBuddy
                    </NavLink>
                    <div className="workspace-appearance">
                        <label className="workspace-theme-control" title="Colour theme">
                            <Palette size={17} aria-hidden="true" />
                            <select aria-label="Colour theme" value={theme} onChange={(event) => changeTheme(event.target.value)}>
                                {WORKSPACE_THEMES.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
                            </select>
                        </label>
                        <fieldset className="workspace-mode-control">
                            <legend className="visually-hidden">Light or dark</legend>
                            {WORKSPACE_MODES.map(({ id, label }) => {
                                const Icon = MODE_ICONS[id];
                                return (
                                    <label key={id} title={MODE_HINTS[id]}>
                                        <input type="radio" name="workspace-mode" value={id} checked={mode === id} onChange={() => changeMode(id)} />
                                        <Icon size={15} aria-hidden="true" />
                                        <span>{label}</span>
                                    </label>
                                );
                            })}
                        </fieldset>
                    </div>
                </header>

                <div className="sidebar-links">
                    <nav className="nav-main" aria-label="Study tools">
                        <NavLink to="/" end className="nav-link">
                            <LayoutDashboard size={20} /> Dashboard
                        </NavLink>
                        <NavLink to="/plan" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                            <Calendar size={20} /> Study Plan
                        </NavLink>
                        <NavLink to="/quiz" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                            <BrainCircuit size={20} /> AI Quizzes
                        </NavLink>
                        <NavLink to="/pomodoro" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                            <Sprout size={20} /> Focus Garden
                        </NavLink>
                        <NavLink to="/pet" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                            <PawPrint size={20} /> My Pet
                        </NavLink>

                        <NavLink to="/crews" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                            <Users size={20} /> Crews
                        </NavLink>
                        <NavLink to="/leaderboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                            <Trophy size={20} /> Leaderboard
                        </NavLink>
                    </nav>

                    <nav className="nav-account" aria-label="Account">
                        <NavLink to="/profile" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                            <User size={20} /> Profile
                        </NavLink>
                        <button
                            onClick={handleLogout}
                            className="nav-link"
                            type="button"
                        >
                            <LogOut size={20} /> Logout
                        </button>
                    </nav>
                </div>
            </aside>

            <main className="main-content fade-in">
                <Outlet context={{ theme, changeTheme }} />
            </main>
        </div>
    );
};

export default Layout;
