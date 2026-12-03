import React, { useState, useEffect, useLayoutEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import StudyPlan from './pages/StudyPlan';
import Quiz from './pages/Quiz';
import Pomodoro from './pages/Pomodoro';
import MyPet from './pages/MyPet';

import Leaderboard from './pages/Leaderboard';
import FriendProfile from './pages/FriendProfile';
import Crews from './pages/Crews';
import CrewDetail from './pages/CrewDetail';
import StudyAnalysis from './pages/StudyAnalysis';
import { auth, db } from './firebase';
import { onAuthStateChanged, getRedirectResult } from 'firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';
import { ensureSocialProfile } from './utils/socialSignIn';
import { syncStartupMode, syncStartupTheme } from './utils/workspaceTheme';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useLayoutEffect(() => {
    if (!loading && !user) {
      syncStartupTheme(null);
      syncStartupMode(null);
    }
  }, [loading, user]);

  useEffect(() => {
    getRedirectResult(auth).then(async (result) => {
      if (result?.user) await ensureSocialProfile(result.user);
    }).catch((err) => {
      console.error("Redirect sign-in error:", err);
    });

    // Listen for auth state changes immediately
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Update lastActive status
  useEffect(() => {
    if (!user) return;

    const updatePresence = async () => {
      try {
        const uRef = doc(db, 'users', user.uid);
        await updateDoc(uRef, {
          lastActive: new Date().toISOString()
        });
      } catch (err) {
        console.error("Failed to update presence", err);
      }
    };

    updatePresence(); // Run immediately on mount/login
    const intervalId = setInterval(updatePresence, 60000); // And then every 1 minute

    return () => clearInterval(intervalId);
  }, [user]);

  if (loading) {
    return (
      <div className="app-loading" role="status" aria-label="Loading StudyBuddy">
        <span className="pulse-indicator" aria-hidden="true" />
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        {!user && <Route index element={<Home />} />}
        <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
        <Route path="/signup" element={!user ? <Signup /> : <Navigate to="/" />} />

        {/* Protected Routes */}
        <Route element={user ? <Layout key={user.uid} userId={user.uid} /> : <Navigate to="/login" replace />}>
          {user && <Route index element={<Dashboard user={user} />} />}
          <Route path="profile" element={<Profile user={user} />} />
          <Route path="plan" element={<StudyPlan user={user} />} />
          <Route path="quiz" element={<Quiz user={user} />} />
          <Route path="pomodoro" element={<Pomodoro user={user} />} />
          <Route path="pet" element={<MyPet user={user} />} />
          <Route path="study-analysis" element={<StudyAnalysis user={user} />} />
          <Route path="leaderboard" element={<Leaderboard user={user} />} />
          <Route path="crews" element={<Crews user={user} />} />
          <Route path="crews/:crewId" element={<CrewDetail user={user} />} />
          <Route path="friend/:uid" element={<FriendProfile />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
