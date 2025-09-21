import { AnalysisSession, RecoveryJourney } from '../types';

const SESSIONS_KEY = 'ai_chart_pro_sessions';
const RECOVERY_JOURNEYS_KEY = 'ai_chart_pro_recovery_journeys';

// We need to handle File objects during JSON serialization
const replacer = (key: string, value: any) => {
    if (key === 'imageFile') {
        return undefined; // Exclude File object from serialization
    }
    return value;
};

// Helper to get all sessions from localStorage
const getAllSessions = (): AnalysisSession[] => {
  const sessionsJson = localStorage.getItem(SESSIONS_KEY);
  // We don't need a reviver because we reconstruct the File object when needed
  return sessionsJson ? JSON.parse(sessionsJson) : [];
};

// Helper to save all sessions to localStorage
const saveAllSessions = (sessions: AnalysisSession[]) => {
  localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions, replacer));
};

// --- Analysis Session API ---

export const getSessionsForUser = (userId: string): AnalysisSession[] => {
  const allSessions = getAllSessions();
  return allSessions.filter(session => session.userId === userId).sort((a, b) => new Date(b.id).getTime() - new Date(a.id).getTime());
};

export const saveSession = (session: AnalysisSession) => {
  const allSessions = getAllSessions();
  // Check if session already exists to avoid duplicates
  const existingIndex = allSessions.findIndex(s => s.id === session.id);
  if (existingIndex > -1) {
      allSessions[existingIndex] = session;
  } else {
      allSessions.push(session);
  }
  saveAllSessions(allSessions);
};


// --- Recovery Journey API ---

const getAllJourneys = (): RecoveryJourney[] => {
    const journeysJson = localStorage.getItem(RECOVERY_JOURNEYS_KEY);
    return journeysJson ? JSON.parse(journeysJson) : [];
};

const saveAllJourneys = (journeys: RecoveryJourney[]) => {
    localStorage.setItem(RECOVERY_JOURNEYS_KEY, JSON.stringify(journeys));
};

export const getRecoveryJourneyForUser = (userId: string): RecoveryJourney | null => {
    const allJourneys = getAllJourneys();
    const record = allJourneys.find(p => p.userId === userId);
    return record || null;
};

export const saveRecoveryJourney = (journey: RecoveryJourney) => {
    const allJourneys = getAllJourneys();
    const existingIndex = allJourneys.findIndex(p => p.userId === journey.userId);
    if (existingIndex > -1) {
        allJourneys[existingIndex] = journey;
    } else {
        allJourneys.push(journey);
    }
    saveAllJourneys(allJourneys);
};

export const getAllRecoveryJourneys = (): RecoveryJourney[] => {
    return getAllJourneys();
};