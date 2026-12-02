/* eslint-disable */
import React, { useState, useEffect, useRef } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Play, Pause, RotateCcw, Coffee, Brain, History, Trash2, Download, Settings, X, Save, Bell, Users, Copy, LogIn, LogOut, Maximize, Minimize, Check } from 'lucide-react';
import { doc, getDoc, updateDoc, arrayUnion, collection, addDoc, getDocs, query, orderBy, deleteDoc, setDoc, onSnapshot, serverTimestamp, deleteField } from 'firebase/firestore';
import { db } from '../firebase';
import html2pdf from 'html2pdf.js';
import FocusGarden from '../components/FocusGarden';
import FocusPlant from '../components/FocusPlant';
import FocusPetBuddy from '../components/FocusPetBuddy';
import TimerAlertSettings from '../components/TimerAlertSettings';
import { getGrowthProgress } from '../utils/focusGarden';
import { WORKSPACE_THEMES } from '../utils/workspaceTheme';
import { createTimerAudio, loadTimerAlertPreferences, saveTimerAlertPreferences, showDesktopTimerAlert } from '../utils/timerAlerts';

const POMODORO_STATE_KEY = 'pomodoroState';

const RANK_BORDER_REWARDS = [
    { title: 'Silver Scholar', color: '#cbd5e1', unlockAt: 5 },
    { title: 'Gold Academic', color: '#fbbf24', unlockAt: 15 },
    { title: 'Platinum Prodigy', color: '#2dd4bf', unlockAt: 30 },
    { title: 'Diamond Researcher', color: '#38bdf8', unlockAt: 50 },
    { title: 'Immortal Genius', color: '#e11d48', unlockAt: 100 },
    { title: 'Radiant Polymath', color: '#fef08a', unlockAt: 150 },
    { title: 'Transcendent Luminary', color: '#c084fc', unlockAt: 250 }
];

const generateRoomCode = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
};

const Pomodoro = ({ user }) => {
    const { theme, changeTheme } = useOutletContext();
    const [focusMinutes, setFocusMinutes] = useState(25);
    const [shortBreakMinutes, setShortBreakMinutes] = useState(5);
    const [longBreakMinutes, setLongBreakMinutes] = useState(15);

    // settings form states
    const [tempFocus, setTempFocus] = useState(25);
    const [tempShort, setTempShort] = useState(5);
    const [tempLong, setTempLong] = useState(15);
    const [showSettings, setShowSettings] = useState(false);

    const [timeLeft, setTimeLeft] = useState(25 * 60);
    const [isActive, setIsActive] = useState(false);
    const [timerMode, setTimerMode] = useState('focus'); // 'focus', 'shortBreak', 'longBreak'
    const [sessionCount, setSessionCount] = useState(0);
    const [focusHistory, setFocusHistory] = useState([]);
    const [historyStatus, setHistoryStatus] = useState('loading');
    const timerRef = useRef(null);
    const targetEndTimeRef = useRef(null);
    const timerAudio = useRef(null);
    const [alertPreferences, setAlertPreferences] = useState(() => loadTimerAlertPreferences(user?.uid));
    const [completionAlert, setCompletionAlert] = useState('');
    const [roomCodeInput, setRoomCodeInput] = useState('');
    const [activeRoomCode, setActiveRoomCode] = useState('');
    const [activeRoom, setActiveRoom] = useState(null);
    const [roomError, setRoomError] = useState('');
    const [roomCopied, setRoomCopied] = useState(false);

    // Circular Drag Timer States
    const svgRef = useRef(null);
    const [isDragging, setIsDragging] = useState(false);

    const timerDialogRef = useRef(null);
    const expandButtonRef = useRef(null);
    const restoreExpandFocus = useRef(false);
    const [isExpanded, setIsExpanded] = useState(false);
    const expandLabel = isExpanded ? 'Collapse timer' : 'Expand timer';

    useEffect(() => {
        saveTimerAlertPreferences(user?.uid, alertPreferences);
    }, [user?.uid, alertPreferences]);

    useEffect(() => () => timerAudio.current?.dispose(), []);

    const getTimerAudio = () => timerAudio.current ??= createTimerAudio();
    const changeAlertPreferences = (changes) => {
        if (changes.sound) {
            timerAudio.current?.stop();
            if (changes.sound !== 'silent') void getTimerAudio().unlock();
        }
        setAlertPreferences(current => ({ ...current, ...changes }));
    };

    const dismissAlert = () => {
        setCompletionAlert('');
        timerAudio.current?.stop();
    };

    useEffect(() => {
        if (isExpanded && timerDialogRef.current && !timerDialogRef.current.open) {
            timerDialogRef.current.showModal();
            expandButtonRef.current?.focus();
        } else if (!isExpanded && restoreExpandFocus.current) {
            restoreExpandFocus.current = false;
            expandButtonRef.current?.focus();
        }
    }, [isExpanded]);

    const toggleExpandedTimer = () => {
        if (isExpanded) {
            timerDialogRef.current.close();
        } else if (timerDialogRef.current?.showModal) {
            setIsExpanded(true);
        }
    };

    const handleTimerDialogClose = () => {
        restoreExpandFocus.current = true;
        setIsExpanded(false);
    };

    const displayName = user?.displayName || user?.email?.split('@')[0] || 'StudyBuddy';

    const getRoomMember = () => ({
        uid: user.uid,
        name: displayName,
        email: user.email || '',
        photoURL: user.photoURL || '',
        joinedAt: new Date().toISOString()
    });

    const isRoomHost = Boolean(activeRoomCode && activeRoom?.hostId === user?.uid);
    const roomControlDisabled = Boolean(activeRoomCode && !isRoomHost);

    const getDurationForMode = (mode) => {
        if (mode === 'shortBreak') return shortBreakMinutes * 60;
        if (mode === 'longBreak') return longBreakMinutes * 60;
        return focusMinutes * 60;
    };

    const updateRoomTimer = async (timerUpdates) => {
        if (!activeRoomCode || !isRoomHost) return;

        try {
            await updateDoc(doc(db, 'focusRooms', activeRoomCode), {
                ...timerUpdates,
                updatedAt: serverTimestamp()
            });
        } catch (err) {
            console.error('Error syncing focus room timer:', err);
            setRoomError('Could not sync the room timer.');
        }
    };


    // Initialize from Local Storage
    useEffect(() => {
        const configSaved = localStorage.getItem('pomodoroConfig');
        let fM = 25, sBM = 5, lBM = 15;
        if (configSaved) {
            try {
                const conf = JSON.parse(configSaved);
                fM = conf.focus || 25;
                sBM = conf.short || 5;
                lBM = conf.long || 15;
                setFocusMinutes(fM);
                setShortBreakMinutes(sBM);
                setLongBreakMinutes(lBM);
                setTempFocus(fM);
                setTempShort(sBM);
                setTempLong(lBM);
            } catch (e) { }
        }

        const saved = localStorage.getItem(POMODORO_STATE_KEY);
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                setTimerMode(parsed.timerMode || 'focus');
                setSessionCount(parsed.sessionCount || 0);

                if (parsed.isActive && parsed.targetEndTime) {
                    targetEndTimeRef.current = parsed.targetEndTime;
                    const remaining = Math.max(0, Math.floor((parsed.targetEndTime - Date.now()) / 1000));
                    setTimeLeft(remaining);
                    setIsActive(true);
                } else {
                    setTimeLeft(parsed.timeLeft !== undefined ? parsed.timeLeft : (parsed.timerMode === 'shortBreak' ? sBM * 60 : parsed.timerMode === 'longBreak' ? lBM * 60 : fM * 60));
                    setIsActive(false);
                }
            } catch (e) {
                console.error("Failed to parse pomodoro state", e);
            }
        }
    }, []);

    const saveState = (active, left, mode, count, targetTime) => {
        localStorage.setItem(POMODORO_STATE_KEY, JSON.stringify({
            isActive: active,
            timeLeft: left,
            timerMode: mode,
            sessionCount: count,
            targetEndTime: targetTime
        }));
    };

    const updateTimeFromPointer = (clientX, clientY) => {
        if (!svgRef.current || isActive || roomControlDisabled) return;
        const bounds = svgRef.current.getBoundingClientRect();
        const centerX = bounds.left + bounds.width / 2;
        const centerY = bounds.top + bounds.height / 2;
        
        const dx = clientX - centerX;
        const dy = clientY - centerY;
        
        let deg = Math.atan2(dy, dx) * (180 / Math.PI);
        deg = deg + 90;
        if (deg < 0) deg += 360;
        
        const maxTime = 180; // 360 degrees = 180 minutes
        let newMin = Math.round((deg / 360) * maxTime);
        if (newMin < 1) newMin = 1;
        if (newMin > maxTime) newMin = maxTime;

        if (timerMode === 'focus') {
            setFocusMinutes(newMin);
            setTempFocus(newMin);
        } else if (timerMode === 'shortBreak') {
            setShortBreakMinutes(newMin);
            setTempShort(newMin);
        } else {
            setLongBreakMinutes(newMin);
            setTempLong(newMin);
        }
        
        setTimeLeft(newMin * 60);
    };

    useEffect(() => {
        const handleMouseMove = (e) => {
            if (isDragging) updateTimeFromPointer(e.clientX, e.clientY);
        };
        const handleTouchMove = (e) => {
            if (isDragging) {
                if (e.cancelable) e.preventDefault();
                updateTimeFromPointer(e.touches[0].clientX, e.touches[0].clientY);
            }
        };
        const handleMouseUp = () => {
            if (isDragging) {
                setIsDragging(false);
                let finalMin = focusMinutes;
                if (timerMode === 'shortBreak') finalMin = shortBreakMinutes;
                if (timerMode === 'longBreak') finalMin = longBreakMinutes;
                saveState(false, finalMin * 60, timerMode, sessionCount, null);
                
                const conf = JSON.parse(localStorage.getItem('pomodoroConfig') || '{}');
                if (timerMode === 'focus') conf.focus = finalMin;
                else if (timerMode === 'shortBreak') conf.short = finalMin;
                else conf.long = finalMin;
                localStorage.setItem('pomodoroConfig', JSON.stringify(conf));

                updateRoomTimer({
                    'timer.mode': timerMode,
                    'timer.timeLeft': finalMin * 60,
                    'timer.isActive': false,
                    'timer.endsAt': null,
                    'timer.focusMinutes': focusMinutes,
                    'timer.shortBreakMinutes': shortBreakMinutes,
                    'timer.longBreakMinutes': longBreakMinutes
                });
            }
        };

        if (isDragging) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
            window.addEventListener('touchmove', handleTouchMove, { passive: false });
            window.addEventListener('touchend', handleMouseUp);
        }

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
            window.removeEventListener('touchmove', handleTouchMove);
            window.removeEventListener('touchend', handleMouseUp);
        };
    }, [isDragging, timerMode, focusMinutes, shortBreakMinutes, longBreakMinutes, sessionCount, isActive]);


    const applySettings = () => {
        if (roomControlDisabled) {
            setRoomError('Only the host can change the shared timer settings.');
            return;
        }

        const f = Math.min(180, Math.max(1, tempFocus));
        const s = Math.max(1, tempShort);
        const l = Math.max(1, tempLong);
        dismissAlert();
        setFocusMinutes(f);
        setShortBreakMinutes(s);
        setLongBreakMinutes(l);
        localStorage.setItem('pomodoroConfig', JSON.stringify({ focus: f, short: s, long: l }));
        setShowSettings(false);
        setIsActive(false);
        setTimerMode('focus');
        setTimeLeft(f * 60);
        targetEndTimeRef.current = null;
        saveState(false, f * 60, 'focus', sessionCount, null);
        updateRoomTimer({
            'timer.mode': 'focus',
            'timer.timeLeft': f * 60,
            'timer.isActive': false,
            'timer.endsAt': null,
            'timer.focusMinutes': f,
            'timer.shortBreakMinutes': s,
            'timer.longBreakMinutes': l
        });
    };

    useEffect(() => {
        if (user) {
            fetchFocusHistory();
        }
    }, [user]);

    const fetchFocusHistory = async () => {
        try {
            const historyRef = collection(doc(db, 'users', user.uid), 'focusSessions');
            const q = query(historyRef, orderBy('createdAt', 'desc'));
            const snap = await getDocs(q);
            const fetched = snap.docs.map(d => ({ id: d.id, ...d.data() }));
            setFocusHistory(fetched);
            setHistoryStatus('ready');
        } catch (err) {
            setHistoryStatus('error');
            console.error('Error fetching focus history:', err);
        }
    };

    useEffect(() => {
        if (!activeRoomCode) {
            setActiveRoom(null);
            return;
        }

        const roomRef = doc(db, 'focusRooms', activeRoomCode);
        const unsubscribe = onSnapshot(roomRef, (snapshot) => {
            if (!snapshot.exists()) {
                setActiveRoom(null);
                setActiveRoomCode('');
                setRoomError('Focus room no longer exists.');
                return;
            }
            const roomData = { id: snapshot.id, ...snapshot.data() };
            const roomTimer = roomData.timer;
            setActiveRoom(roomData);

            if (roomTimer) {
                const nextMode = roomTimer.mode || 'focus';
                setTimerMode(nextMode);

                if (typeof roomTimer.focusMinutes === 'number') {
                    setFocusMinutes(roomTimer.focusMinutes);
                    setTempFocus(roomTimer.focusMinutes);
                }
                if (typeof roomTimer.shortBreakMinutes === 'number') {
                    setShortBreakMinutes(roomTimer.shortBreakMinutes);
                    setTempShort(roomTimer.shortBreakMinutes);
                }
                if (typeof roomTimer.longBreakMinutes === 'number') {
                    setLongBreakMinutes(roomTimer.longBreakMinutes);
                    setTempLong(roomTimer.longBreakMinutes);
                }

                if (roomTimer.isActive && roomTimer.endsAt) {
                    const remaining = Math.max(0, Math.floor((roomTimer.endsAt - Date.now()) / 1000));
                    targetEndTimeRef.current = roomTimer.endsAt;
                    setTimeLeft(remaining);
                    setIsActive(true);
                    saveState(true, remaining, nextMode, sessionCount, roomTimer.endsAt);
                } else if (typeof roomTimer.timeLeft === 'number') {
                    targetEndTimeRef.current = null;
                    setIsActive(false);
                    setTimeLeft(roomTimer.timeLeft);
                    saveState(false, roomTimer.timeLeft, nextMode, sessionCount, null);
                }
            }
        }, (err) => {
            console.error('Error listening to focus room:', err);
            setRoomError('Could not load focus room.');
        });

        return unsubscribe;
    }, [activeRoomCode]);

    const handleCreateRoom = async () => {
        setRoomError('');
        try {
            const code = generateRoomCode();
            const roomRef = doc(db, 'focusRooms', code);
            await setDoc(roomRef, {
                code,
                hostId: user.uid,
                hostName: displayName,
                status: 'waiting',
                timer: {
                    mode: timerMode,
                    timeLeft,
                    isActive: false,
                    endsAt: null,
                    focusMinutes,
                    shortBreakMinutes,
                    longBreakMinutes
                },
                members: {
                    [user.uid]: getRoomMember()
                },
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp()
            });
            setActiveRoomCode(code);
            setRoomCodeInput('');
            setRoomCopied(false);
        } catch (err) {
            console.error('Error creating focus room:', err);
            setRoomError('Could not create focus room.');
        }
    };

    const handleJoinRoom = async (e) => {
        e.preventDefault();
        setRoomError('');
        const code = roomCodeInput.trim().toUpperCase();
        if (code.length < 4) {
            setRoomError('Enter a valid room code.');
            return;
        }

        try {
            const roomRef = doc(db, 'focusRooms', code);
            const roomSnap = await getDoc(roomRef);
            if (!roomSnap.exists()) {
                setRoomError('No focus room found with that code.');
                return;
            }

            await updateDoc(roomRef, {
                [`members.${user.uid}`]: getRoomMember(),
                updatedAt: serverTimestamp()
            });
            setActiveRoomCode(code);
            setRoomCodeInput('');
            setRoomCopied(false);
        } catch (err) {
            console.error('Error joining focus room:', err);
            setRoomError('Could not join focus room.');
        }
    };

    const handleLeaveRoom = async () => {
        if (!activeRoomCode) return;
        try {
            const roomRef = doc(db, 'focusRooms', activeRoomCode);
            await updateDoc(roomRef, {
                [`members.${user.uid}`]: deleteField(),
                updatedAt: serverTimestamp()
            });
        } catch (err) {
            console.error('Error leaving focus room:', err);
        }
        setActiveRoomCode('');
        setActiveRoom(null);
        setRoomCopied(false);
    };

    const handleCopyRoomCode = async () => {
        if (!activeRoomCode) return;
        try {
            await navigator.clipboard.writeText(activeRoomCode);
            setRoomCopied(true);
            setTimeout(() => setRoomCopied(false), 1800);
        } catch (err) {
            console.error('Error copying room code:', err);
            setRoomError(`Room code: ${activeRoomCode}`);
        }
    };

    const handleDeleteSession = async (sessionId, e) => {
        if (e) e.stopPropagation();
        if (window.confirm("Are you sure you want to delete this session record?")) {
            try {
                await deleteDoc(doc(db, 'users', user.uid, 'focusSessions', sessionId));
                setFocusHistory(prev => prev.filter(s => s.id !== sessionId));
            } catch (err) {
                console.error("Error deleting session", err);
                alert("Failed to delete session.");
            }
        }
    };

    const handleExportReport = () => {
        if (focusHistory.length === 0) {
            alert("No focus sessions to export!");
            return;
        }

        const printContent = document.createElement('div');
        printContent.style.padding = '40px';
        printContent.style.fontFamily = 'system-ui, -apple-system, sans-serif';
        printContent.style.color = '#333';
        printContent.style.background = '#fff';

        const totalMinutes = focusHistory.reduce((acc, curr) => acc + (curr.duration || 0), 0);
        const totalHours = (totalMinutes / 60).toFixed(1);

        let htmlStr = `
            <div style="text-align: center; margin-bottom: 30px;">
                <h1 style="color: #4f46e5; margin: 0 0 10px 0;">StudyBuddy Pro</h1>
                <h2 style="color: #1e293b; margin: 0 0 5px 0;">Focus Timer Report</h2>
                <p style="color: #64748b; margin: 0;">Total Focus Time: <strong>${totalHours} Hours</strong> (${focusHistory.length} Sessions)</p>
                <p style="color: #64748b; margin: 5px 0 0 0;">Generated on: ${new Date().toLocaleDateString()}</p>
            </div>
            <hr style="border: 0; border-top: 1px solid #e2e8f0; margin-bottom: 20px;" />
            
            <table style="width: 100%; border-collapse: collapse; text-align: left;">
                <thead>
                    <tr style="background-color: #f8fafc; border-bottom: 2px solid #e2e8f0;">
                        <th style="padding: 12px; color: #475569; font-weight: 600;">Date</th>
                        <th style="padding: 12px; color: #475569; font-weight: 600;">Time</th>
                        <th style="padding: 12px; color: #475569; font-weight: 600;">Mode</th>
                        <th style="padding: 12px; color: #475569; font-weight: 600;">Duration</th>
                    </tr>
                </thead>
                <tbody>
        `;

        focusHistory.forEach(session => {
            const date = new Date(session.createdAt).toLocaleDateString();
            const time = new Date(session.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            htmlStr += `
                <tr style="border-bottom: 1px solid #f1f5f9;">
                    <td style="padding: 12px; color: #334155;">${date}</td>
                    <td style="padding: 12px; color: #334155;">${time}</td>
                    <td style="padding: 12px; color: #334155;">${session.mode}</td>
                    <td style="padding: 12px; color: #16a34a; font-weight: 500;">${session.duration} min</td>
                </tr>
            `;
        });

        htmlStr += `
                </tbody>
            </table>
            
            <div style="text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px dashed #cbd5e1; color: #94a3b8; font-size: 0.85rem;">
                Powered by StudyBuddy Pro
            </div>
        `;

        printContent.innerHTML = htmlStr;
        document.body.appendChild(printContent);

        const opt = {
            margin: 10,
            filename: `Focus_Report_${new Date().toLocaleDateString().replace(/\//g, '-')}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2 },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };

        try {
            html2pdf().set(opt).from(printContent).save().then(() => {
                document.body.removeChild(printContent);
            });
        } catch (err) {
            console.error("Failed to export PDF", err);
            document.body.removeChild(printContent);
            alert("Failed to export PDF.");
        }
    };

    useEffect(() => {
        if (isActive && timeLeft > 0) {
            timerRef.current = setInterval(() => {
                if (targetEndTimeRef.current) {
                    const remaining = Math.max(0, Math.floor((targetEndTimeRef.current - Date.now()) / 1000));
                    setTimeLeft(remaining);
                } else {
                    setTimeLeft((prev) => prev - 1);
                }
            }, 1000);
        } else if (isActive && timeLeft === 0) {
            handleComplete();
        }
        return () => {
            clearInterval(timerRef.current);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isActive, timeLeft]);

    const handleComplete = async () => {
        clearInterval(timerRef.current);
        setIsActive(false);
        targetEndTimeRef.current = null;

        const focusComplete = timerMode === 'focus';
        const title = focusComplete ? 'Focus session complete' : 'Break complete';
        setCompletionAlert(title);
        timerAudio.current?.play(alertPreferences.sound);
        if (alertPreferences.desktop) {
            showDesktopTimerAlert(title, focusComplete ? 'Time for a break.' : 'Ready for another focus session?');
        }

        let newMode = timerMode;
        let newTimeLeft = 0;
        let newSessionCount = sessionCount;

        if (timerMode === 'focus') {
            // Finished a focus session! Update Firestore
            try {
                const userRef = doc(db, 'users', user.uid);

                // Save focus session to history subcollection
                const historyRef = collection(userRef, 'focusSessions');
                await addDoc(historyRef, {
                    mode: 'Focus Session',
                    duration: focusMinutes,
                    createdAt: new Date().toISOString()
                });
                fetchFocusHistory(); // Refresh list

                const userSnap = await getDoc(userRef);
                if (userSnap.exists()) {
                    const currentHours = userSnap.data().totalStudyHours || 0;
                    const newHours = currentHours + (focusMinutes / 60);

                    let updates = {
                        totalStudyHours: newHours
                    };

                    const mailbox = userSnap.data().mailbox || [];
                    const unlockedBorders = userSnap.data().unlockedBorders || [];
                    const existingRewardColors = new Set([
                        ...mailbox.map(item => item.rewardHex),
                        ...unlockedBorders
                    ]);
                    const crossedRewards = RANK_BORDER_REWARDS
                        .filter(rank => currentHours < rank.unlockAt && newHours >= rank.unlockAt && !existingRewardColors.has(rank.color))
                        .map(rank => ({
                            id: `rank-${rank.unlockAt}-${rank.color.replace('#', '')}`,
                            title: `Rank Up: ${rank.title}!`,
                            desc: `Congratulations! You've reached ${rank.title}. Claim your exclusive border reward!`,
                            rewardHex: rank.color,
                            claimed: false,
                            timestamp: new Date().toISOString()
                        }));

                    if (crossedRewards.length > 0) {
                        updates.mailbox = arrayUnion(...crossedRewards);
                    }

                    await updateDoc(userRef, updates);
                }
            } catch (err) {
                console.error('Error updating study hours', err);
            }

            newSessionCount = sessionCount + 1;
            setSessionCount(newSessionCount);

            // Auto-switch to long break every 4 sessions, otherwise short break
            if (newSessionCount % 4 === 0) {
                newMode = 'longBreak';
                newTimeLeft = longBreakMinutes * 60;
            } else {
                newMode = 'shortBreak';
                newTimeLeft = shortBreakMinutes * 60;
            }
        } else {
            // Finished break (either short or long)
            newMode = 'focus';
            newTimeLeft = focusMinutes * 60;
        }

        setTimerMode(newMode);
        setTimeLeft(newTimeLeft);
        saveState(false, newTimeLeft, newMode, newSessionCount, null);
        updateRoomTimer({
            'timer.mode': newMode,
            'timer.timeLeft': newTimeLeft,
            'timer.isActive': false,
            'timer.endsAt': null,
            'timer.focusMinutes': focusMinutes,
            'timer.shortBreakMinutes': shortBreakMinutes,
            'timer.longBreakMinutes': longBreakMinutes
        });
    };

    const toggleTimer = () => {
        if (roomControlDisabled) {
            setRoomError('Only the host can control the shared timer.');
            return;
        }

        if (!isActive) {
            dismissAlert();
            if (alertPreferences.sound !== 'silent') void getTimerAudio().unlock();

            const nextEndTime = Date.now() + timeLeft * 1000;
            targetEndTimeRef.current = nextEndTime;
            setIsActive(true);
            saveState(true, timeLeft, timerMode, sessionCount, nextEndTime);
            updateRoomTimer({
                'timer.mode': timerMode,
                'timer.timeLeft': timeLeft,
                'timer.isActive': true,
                'timer.endsAt': nextEndTime,
                'timer.focusMinutes': focusMinutes,
                'timer.shortBreakMinutes': shortBreakMinutes,
                'timer.longBreakMinutes': longBreakMinutes
            });
        } else {
            const pausedTimeLeft = targetEndTimeRef.current
                ? Math.max(0, Math.floor((targetEndTimeRef.current - Date.now()) / 1000))
                : timeLeft;
            targetEndTimeRef.current = null;
            setIsActive(false);
            setTimeLeft(pausedTimeLeft);
            saveState(false, pausedTimeLeft, timerMode, sessionCount, null);
            updateRoomTimer({
                'timer.mode': timerMode,
                'timer.timeLeft': pausedTimeLeft,
                'timer.isActive': false,
                'timer.endsAt': null,
                'timer.focusMinutes': focusMinutes,
                'timer.shortBreakMinutes': shortBreakMinutes,
                'timer.longBreakMinutes': longBreakMinutes
            });
        }
    };

    const resetTimer = () => {
        if (roomControlDisabled) {
            setRoomError('Only the host can reset the shared timer.');
            return;
        }

        dismissAlert();
        setIsActive(false);
        targetEndTimeRef.current = null;
        let newTime = focusMinutes * 60;
        if (timerMode === 'shortBreak') newTime = shortBreakMinutes * 60;
        else if (timerMode === 'longBreak') newTime = longBreakMinutes * 60;

        setTimeLeft(newTime);
        saveState(false, newTime, timerMode, sessionCount, null);
        updateRoomTimer({
            'timer.mode': timerMode,
            'timer.timeLeft': newTime,
            'timer.isActive': false,
            'timer.endsAt': null,
            'timer.focusMinutes': focusMinutes,
            'timer.shortBreakMinutes': shortBreakMinutes,
            'timer.longBreakMinutes': longBreakMinutes
        });
    };

    const changeMode = (mode) => {
        if (roomControlDisabled) {
            setRoomError('Only the host can change the shared timer mode.');
            return;
        }

        const newTime = getDurationForMode(mode);

        dismissAlert();
        setIsActive(false);
        setTimerMode(mode);
        setTimeLeft(newTime);
        targetEndTimeRef.current = null;
        saveState(false, newTime, mode, sessionCount, null);
        updateRoomTimer({
            'timer.mode': mode,
            'timer.timeLeft': newTime,
            'timer.isActive': false,
            'timer.endsAt': null,
            'timer.focusMinutes': focusMinutes,
            'timer.shortBreakMinutes': shortBreakMinutes,
            'timer.longBreakMinutes': longBreakMinutes
        });
    }

    const formatTime = (seconds) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    // Calculate progress for the circular timer
    const MAX_MINUTES = 180;
    const displayPercent = (timeLeft / (MAX_MINUTES * 60)) * 100;
    const circleCircumference = 282.74; // 2 * pi * 45
    const strokeDashoffset = circleCircumference - (circleCircumference * displayPercent) / 100;
    const growthProgress = getGrowthProgress(focusMinutes * 60, timeLeft);
    const timerLabel = timerMode === 'focus' ? 'Focus session' : timerMode === 'shortBreak' ? 'Short break' : 'Long break';
    const roomTimerLabel = activeRoom?.timer?.mode === 'shortBreak'
        ? 'Short break'
        : activeRoom?.timer?.mode === 'longBreak'
            ? 'Long break'
            : 'Focus';


    const timerPanel = (
        <div className="glass-card focus-timer-panel" data-expanded={isExpanded || undefined}>
            <div className="focus-timer-tools">
                <button
                    type="button"
                    onClick={toggleExpandedTimer}
                    ref={expandButtonRef}
                    title={expandLabel}
                    aria-label={expandLabel}
                >
                    {isExpanded ? <Minimize size={21} /> : <Maximize size={21} />}
                </button>
                <button
                    type="button"
                    onClick={() => setShowSettings(!showSettings)}
                    title="Timer Settings"
                    aria-label="Timer Settings"
                    aria-expanded={showSettings}
                >
                    {showSettings ? <X size={21} /> : <Settings size={21} />}
                </button>
            </div>
            <div className="focus-timer-body">
                {completionAlert && (
                    <div className="focus-completion-alert">
                        <Bell size={18} aria-hidden="true" />
                        <p role="status">{completionAlert}</p>
                        <button type="button" onClick={dismissAlert} title="Dismiss alert" aria-label="Dismiss alert">
                            <X size={18} aria-hidden="true" />
                        </button>
                    </div>
                )}
                {showSettings ? (
                    <div className="fade-in" style={{ textAlign: 'left', marginBottom: '2rem' }}>
                        <h3 style={{ color: 'var(--primary-accent)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Settings size={20} /> Timer Settings
                        </h3>
                        <fieldset className="focus-theme-picker">
                            <legend>Colour theme</legend>
                            <div className="focus-theme-options">
                                {WORKSPACE_THEMES.map(({ id, label }) => (
                                    <label key={id} className="focus-theme-option">
                                        <input
                                            type="radio"
                                            name="focus-timer-theme"
                                            value={id}
                                            checked={theme === id}
                                            onChange={() => changeTheme(id)}
                                        />
                                        <span className="focus-theme-choice">
                                            <span className="focus-theme-swatch" data-study-theme={id} aria-hidden="true">
                                                {theme === id && <Check size={13} strokeWidth={3} />}
                                            </span>
                                            {label}
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </fieldset>
                        <TimerAlertSettings
                            preferences={alertPreferences}
                            onChange={changeAlertPreferences}
                            onPreview={() => void getTimerAudio().preview(alertPreferences.sound)}
                        />
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Focus Time (minutes, max 180)</label>
                                <input type="number" min="1" max="180" className="input-field" value={tempFocus} onChange={e => setTempFocus(Number(e.target.value))} style={{ width: '100%' }} />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Short Break (minutes)</label>
                                <input type="number" min="1" className="input-field" value={tempShort} onChange={e => setTempShort(Number(e.target.value))} style={{ width: '100%' }} />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Long Break (minutes)</label>
                                <input type="number" min="1" className="input-field" value={tempLong} onChange={e => setTempLong(Number(e.target.value))} style={{ width: '100%' }} />
                            </div>
                        </div>
                        <button onClick={applySettings} className="btn-primary" style={{ width: '100%', display: 'flex', justifyContent: 'center', gap: '8px' }}>
                            <Save size={18} /> Apply Settings
                        </button>
                    </div>
                ) : (
                    <>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '2rem', width: '100%' }}>
                            <button
                                className={`btn-secondary ${timerMode === 'focus' ? 'active-mode' : ''}`}
                                onClick={() => changeMode('focus')}
                                disabled={roomControlDisabled}
                                style={{ width: '100%', borderColor: timerMode === 'focus' ? 'var(--primary-accent)' : '', color: timerMode === 'focus' ? 'var(--primary-accent)' : '', opacity: roomControlDisabled ? 0.6 : 1, cursor: roomControlDisabled ? 'not-allowed' : 'pointer' }}
                            >
                                <Brain size={18} style={{ marginRight: '8px' }} /> Focus
                            </button>
                            <div style={{ display: 'flex', gap: '0.75rem', width: '100%' }}>
                                <button
                                    className={`btn-secondary ${timerMode === 'shortBreak' ? 'active-mode' : ''}`}
                                    onClick={() => changeMode('shortBreak')}
                                    disabled={roomControlDisabled}
                                    style={{ flex: 1, borderColor: timerMode === 'shortBreak' ? 'var(--secondary-accent)' : '', color: timerMode === 'shortBreak' ? 'var(--secondary-accent)' : '', opacity: roomControlDisabled ? 0.6 : 1, cursor: roomControlDisabled ? 'not-allowed' : 'pointer' }}
                                >
                                    <Coffee size={16} style={{ marginRight: '6px' }} /> Short Break
                                </button>
                                <button
                                    className={`btn-secondary ${timerMode === 'longBreak' ? 'active-mode' : ''}`}
                                    onClick={() => changeMode('longBreak')}
                                    disabled={roomControlDisabled}
                                    style={{ flex: 1, borderColor: timerMode === 'longBreak' ? 'var(--secondary-accent)' : '', color: timerMode === 'longBreak' ? 'var(--secondary-accent)' : '', opacity: roomControlDisabled ? 0.6 : 1, cursor: roomControlDisabled ? 'not-allowed' : 'pointer' }}
                                >
                                    <Coffee size={16} style={{ marginRight: '6px' }} /> Long Break
                                </button>
                            </div>
                        </div>

                        <FocusPetBuddy
                            userId={user?.uid}
                            studying={isActive && timerMode === 'focus'}
                            onBreak={timerMode !== 'focus'}
                        />

                        {/* Animated Timer Display */}
                        <div
                            className="focus-timer-dial"
                            style={{ cursor: isActive || roomControlDisabled ? 'default' : 'pointer', touchAction: 'none' }}
                            onMouseDown={(e) => {
                                if (isActive || roomControlDisabled) return;
                                setIsDragging(true);
                                updateTimeFromPointer(e.clientX, e.clientY);
                            }}
                            onTouchStart={(e) => {
                                if (isActive || roomControlDisabled) return;
                                setIsDragging(true);
                                updateTimeFromPointer(e.touches[0].clientX, e.touches[0].clientY);
                            }}
                            ref={svgRef}
                            title={!isActive && !roomControlDisabled ? "Drag to adjust the timer duration" : ""}
                        >
                            <svg style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)', overflow: 'visible' }} viewBox="0 0 100 100">
                                {/* Background track */}
                                <circle cx="50" cy="50" r="45" fill="transparent" stroke="var(--glass-border)" strokeWidth="4" />
                                {/* Progress circle */}
                                <circle cx="50" cy="50" r="45" fill="transparent"
                                    stroke={timerMode === 'focus' ? 'var(--theme-progress)' : 'var(--secondary-accent)'}
                                    strokeWidth="6"
                                    strokeDasharray={circleCircumference}
                                    strokeDashoffset={strokeDashoffset}
                                    style={{ transition: isDragging ? 'none' : 'stroke-dashoffset 1s linear', strokeLinecap: 'round' }}
                                />
                                {/* Drag Handle */}
                                {!isActive && (
                                    <circle
                                        cx={50 + 45 * Math.cos((displayPercent / 100) * 2 * Math.PI)}
                                        cy={50 + 45 * Math.sin((displayPercent / 100) * 2 * Math.PI)}
                                        r={isDragging ? "7" : "5"}
                                        fill="#fff"
                                        stroke={timerMode === 'focus' ? 'var(--primary-accent)' : 'var(--secondary-accent)'}
                                        strokeWidth="2"
                                        style={{ 
                                            transition: isDragging ? 'none' : 'all 0.3s ease',
                                            filter: isDragging ? 'drop-shadow(0 0 8px rgba(255,255,255,0.8))' : 'drop-shadow(0 0 4px rgba(0,0,0,0.5))',
                                            cursor: 'grab'
                                        }}
                                    />
                                )}
                            </svg>
                            <div style={{
                                position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                                pointerEvents: 'none'
                            }}>
                                {timerMode === 'focus' && <FocusPlant minutes={focusMinutes} progress={growthProgress} variety={1} running={isActive} />}
                                <span className="focus-timer-time" role="timer" aria-label="Time remaining">{formatTime(timeLeft)}</span>
                                <p className="focus-timer-label">{timerLabel}</p>
                            </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
                            <button onClick={toggleTimer} className="btn-primary" disabled={roomControlDisabled} style={{ width: '140px', opacity: roomControlDisabled ? 0.6 : 1, cursor: roomControlDisabled ? 'not-allowed' : 'pointer' }}>
                                {isActive ? <><Pause size={20} /> Pause</> : <><Play size={20} /> Start</>}
                            </button>
                            <button onClick={resetTimer} className="btn-secondary" aria-label="Reset timer" title="Reset timer" disabled={roomControlDisabled} style={{ opacity: roomControlDisabled ? 0.6 : 1, cursor: roomControlDisabled ? 'not-allowed' : 'pointer' }}>
                                <RotateCcw size={20} />
                            </button>
                        </div>

                        <div style={{ marginTop: '2.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--glass-border)', color: 'var(--text-muted)' }}>
                            <p>Sessions Completed Today: <strong style={{ color: 'var(--success)', fontSize: '1.2rem' }}>{sessionCount}</strong></p>
                        </div>
                    </>
                )}

            </div>
        </div>
    );

    return (
        <div className="focus-workspace fade-in">
            <h1 className="focus-workspace-title">Focus Timer</h1>
            <div className="focus-workspace-timer">
                {!isExpanded && timerPanel}
                <dialog
                    className="focus-timer-dialog"
                    aria-label="Focus Timer"
                    ref={timerDialogRef}
                    onClose={handleTimerDialogClose}
                >
                    {isExpanded && timerPanel}
                </dialog>
            </div>

            <FocusGarden sessions={focusHistory} historyStatus={historyStatus} />

            {/* Focus Room Panel */}
            <div className="glass-card focus-workspace-room" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-main)', margin: 0 }}>
                        <Users size={20} color="var(--primary-accent)" />
                        Focus Room
                    </h3>
                    {activeRoomCode && (
                        <button
                            onClick={handleLeaveRoom}
                            className="btn-secondary"
                            style={{ padding: '0.45rem 0.75rem', display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--danger)' }}
                        >
                            <LogOut size={16} /> Leave
                        </button>
                    )}
                </div>

                {activeRoomCode ? (
                    <>
                        <div style={{ background: 'var(--bg-main)', border: '1px solid var(--glass-border)', borderRadius: '8px', padding: '1rem' }}>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.4rem' }}>Invite Code</p>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
                                <strong style={{ fontSize: '1.6rem', letterSpacing: '0.12em', color: 'var(--text-main)' }}>{activeRoomCode}</strong>
                                <button onClick={handleCopyRoomCode} className="btn-secondary" style={{ padding: '0.55rem 0.75rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <Copy size={16} /> {roomCopied ? 'Copied' : 'Copy'}
                                </button>
                            </div>
                        </div>

                        <div style={{
                            display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem',
                            background: 'var(--bg-main)', border: '1px solid var(--glass-border)',
                            borderRadius: '10px', padding: '0.85rem 1rem'
                        }}>
                            <div>
                                <p style={{ margin: 0, color: 'var(--text-main)', fontWeight: 700 }}>{roomTimerLabel}</p>
                                <p style={{ margin: '0.2rem 0 0', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                                    {isRoomHost ? 'You control this room timer' : `${activeRoom?.hostName || 'Host'} controls this timer`}
                                </p>
                            </div>
                            <span style={{
                                color: activeRoom?.timer?.isActive ? 'var(--success)' : 'var(--text-muted)',
                                fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em'
                            }}>
                                {activeRoom?.timer?.isActive ? 'Running' : 'Ready'}
                            </span>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                                {(activeRoom?.members && Object.keys(activeRoom.members).length) || 1} buddy/buddies in this room
                            </p>
                            {Object.values(activeRoom?.members || {}).map(member => (
                                <div key={member.uid} style={{
                                    display: 'flex', alignItems: 'center', gap: '0.75rem',
                                    background: 'var(--bg-main)', border: '1px solid var(--glass-border)',
                                    borderRadius: '10px', padding: '0.75rem'
                                }}>
                                    <div style={{
                                        width: '34px', height: '34px', borderRadius: '50%',
                                        background: 'linear-gradient(135deg, var(--primary-accent), var(--secondary-accent))',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        overflow: 'hidden', flexShrink: 0, color: 'white', fontWeight: 700
                                    }}>
                                        {member.photoURL ? (
                                            <img src={member.photoURL} alt={member.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        ) : (
                                            member.name?.charAt(0)?.toUpperCase() || '?'
                                        )}
                                    </div>
                                    <div style={{ minWidth: 0 }}>
                                        <p style={{ margin: 0, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{member.name}</p>
                                        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                                            {member.uid === activeRoom?.hostId ? 'Host' : 'Joined'}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                ) : (
                    <>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.5 }}>
                            Create a room and share the code so friends can focus with you.
                        </p>

                        <button onClick={handleCreateRoom} className="btn-primary" style={{ width: '100%', display: 'flex', justifyContent: 'center', gap: '8px' }}>
                            <Users size={18} /> Create Focus Room
                        </button>

                        <form onSubmit={handleJoinRoom} style={{ display: 'flex', gap: '0.5rem' }}>
                            <input
                                className="input-field"
                                value={roomCodeInput}
                                onChange={(e) => setRoomCodeInput(e.target.value.toUpperCase())}
                                placeholder="Room code"
                                maxLength={8}
                                style={{ textTransform: 'uppercase' }}
                            />
                            <button type="submit" className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <LogIn size={16} /> Join
                            </button>
                        </form>
                    </>
                )}

                {roomError && (
                    <p style={{ color: 'var(--danger)', fontSize: '0.85rem', margin: 0 }}>{roomError}</p>
                )}
            </div>

            {/* History Panel */}
            <div className="glass-card focus-workspace-history" style={{ display: 'flex', flexDirection: 'column', minHeight: '400px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-main)', margin: 0 }}>
                        <History size={20} color="var(--primary-accent)" />
                        Focus History
                    </h3>
                    <button onClick={handleExportReport} className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
                        <Download size={16} /> Export
                    </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '500px', overflowY: 'auto', paddingRight: '5px' }}>
                    {focusHistory.length === 0 && (
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', marginTop: '2rem' }}>No past sessions found. Start focusing!</p>
                    )}
                    {focusHistory.map(session => (
                        <div key={session.id} style={{
                            background: 'var(--bg-main)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--glass-border)',
                            display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: 'background 0.2s',
                            boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                        }}
                            onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-main)'}
                            onMouseLeave={e => e.currentTarget.style.background = 'var(--bg-main)'}
                        >
                            <div>
                                <h4 style={{ color: 'var(--primary-accent)', marginBottom: '4px', fontSize: '1rem' }}>{session.mode}</h4>
                                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                    {new Date(session.createdAt).toLocaleDateString()} at {new Date(session.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </p>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <div style={{ background: 'rgba(255,255,255,0.1)', padding: '4px 10px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 'bold' }}>
                                    {session.duration} min
                                </div>
                                <button
                                    onClick={(e) => handleDeleteSession(session.id, e)}
                                    style={{ background: 'transparent', border: 'none', color: 'var(--danger)', cursor: 'pointer', opacity: 0.7, padding: '4px' }}
                                    onMouseEnter={e => e.currentTarget.style.opacity = 1}
                                    onMouseLeave={e => e.currentTarget.style.opacity = 0.7}
                                    title="Delete Session"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

        </div>
    );
};

export default Pomodoro;
