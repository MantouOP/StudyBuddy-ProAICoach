import React, { useLayoutEffect, useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Calendar, BrainCircuit, Sprout, PawPrint, LogOut, Trophy, User, Users, Palette } from 'lucide-react';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';
import { loadWorkspaceTheme, saveWorkspaceTheme, syncStartupTheme, WORKSPACE_THEMES } from '../utils/workspaceTheme';
import './workspace.css';

const Layout = ({ userId }) => {
    const navigate = useNavigate();
    const [theme, setTheme] = useState(() => loadWorkspaceTheme(userId));
    const changeTheme = (id) => setTheme(saveWorkspaceTheme(userId, id));

    useLayoutEffect(() => {
        syncStartupTheme(theme);
    }, [theme]);

    const handleLogout = async () => {
        await signOut(auth);
        navigate('/login');
    };

    return (
        <div className="app-container study-workspace" data-study-theme={theme}>
            <aside className="sidebar liquid-glass">
                <header className="workspace-sidebar-header">
                    <NavLink to="/" end className="workspace-brand">
                        <span className="studybuddy-mark" aria-hidden="true" /> StudyBuddy
                    </NavLink>
                    <label className="workspace-theme-control" title="Colour theme">
                        <Palette size={17} aria-hidden="true" />
                        <select aria-label="Colour theme" value={theme} onChange={(event) => changeTheme(event.target.value)}>
                            {WORKSPACE_THEMES.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
                        </select>
                    </label>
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
