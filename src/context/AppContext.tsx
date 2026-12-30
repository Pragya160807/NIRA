import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_LOCATION_ID,
  findLocationById,
} from '../data/indiaLocations';
import { TRANSLATIONS, TranslationDict } from '../data/translations';
import { analyseLocationWater } from '../engine/waterAnalysis';
import { generateRecommendations } from '../engine/recommendationEngine';
import {
  Language,
  LocationProfile,
  PageRoute,
  ProgressEntry,
  SavedSolutionRecord,
  SelectedLocationRef,
  SolutionStatus,
  WaterAnalysisResult,
  WaterRecommendation,
} from '../types/water';
import {
  findPreferredVoice,
  isSpeechSupported,
  pauseSpeaking,
  resumeSpeaking,
  stopSpeaking,
  VoicePlaybackState,
} from '../utils/voice';

const STORAGE_KEY = 'nira_state_v1';
const LEGACY_NYRA_STORAGE_KEY = 'nyra_state_v1';
const LEGACY_STORAGE_KEY = 'jalsathi_state_v1';

interface PersistedState {
  language: Language;
  selected: SelectedLocationRef;
  savedSolutions: SavedSolutionRecord[];
  progressEntries: ProgressEntry[];
  offlineModeOverride: boolean;
}

function loadPersisted(): PersistedState {
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ??
      window.localStorage.getItem(LEGACY_NYRA_STORAGE_KEY) ??
      window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        language: parsed.language === 'hi' ? 'hi' : 'en',
        selected: parsed.selected?.locationId
          ? parsed.selected
          : { locationId: DEFAULT_LOCATION_ID },
        savedSolutions: Array.isArray(parsed.savedSolutions) ? parsed.savedSolutions : [],
        progressEntries: Array.isArray(parsed.progressEntries) ? parsed.progressEntries : [],
        offlineModeOverride: Boolean(parsed.offlineModeOverride),
      };
    }
  } catch {
    // Ignore storage read issues
  }
  return {
    language: 'en',
    selected: { locationId: DEFAULT_LOCATION_ID },
    savedSolutions: [],
    progressEntries: [],
    offlineModeOverride: false,
  };
}

function parseRouteFromHash(): PageRoute {
  const clean = window.location.hash.replace(/^#\/?/, '').trim();
  const valid: PageRoute[] = ['home', 'my-water', 'map', 'understand', 'solutions', 'progress'];
  return valid.includes(clean as PageRoute) ? (clean as PageRoute) : 'home';
}

interface AppContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: TranslationDict;
  route: PageRoute;
  navigate: (next: PageRoute) => void;
  goBack: () => void;
  canGoBack: boolean;
  selected: SelectedLocationRef;
  setSelectedLocation: (next: SelectedLocationRef) => void;
  location: LocationProfile;
  locationDisplayName: string;
  analysis: WaterAnalysisResult;
  recommendations: WaterRecommendation[];
  isLocationModalOpen: boolean;
  openLocationModal: () => void;
  closeLocationModal: () => void;
  savedSolutions: SavedSolutionRecord[];
  toggleSaveSolution: (solutionId: string) => void;
  updateSolutionStatus: (solutionId: string, status: SolutionStatus) => void;
  getSavedRecord: (solutionId: string) => SavedSolutionRecord | undefined;
  progressEntries: ProgressEntry[];
  addProgressEntry: (entry: Omit<ProgressEntry, 'id'>) => void;
  updateProgressEntryStatus: (id: string, status: SolutionStatus) => void;
  deleteProgressEntry: (id: string) => void;
  loadSampleProgressEntries: () => void;
  voice: VoicePlaybackState;
  speakText: (id: string, title: string, text: string) => void;
  pauseVoice: () => void;
  resumeVoice: () => void;
  stopVoice: () => void;
  isNetworkOnline: boolean;
  offlineModeOverride: boolean;
  isOffline: boolean;
  toggleOfflineMode: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [persisted, setPersisted] = useState<PersistedState>(() => loadPersisted());
  const [route, setRoute] = useState<PageRoute>(() => parseRouteFromHash());
  const [routeHistory, setRouteHistory] = useState<PageRoute[]>([]);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isNetworkOnline, setIsNetworkOnline] = useState<boolean>(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine
  );

  const [voice, setVoice] = useState<VoicePlaybackState>({
    isSupported: isSpeechSupported(),
    isPlaying: false,
    isPaused: false,
    activeId: null,
    title: '',
    text: '',
    language: persisted.language,
    notice: null,
    progressChar: 0,
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // Ignore storage quota issues
    }
  }, [persisted]);

  useEffect(() => {
    const onHash = () => setRoute(parseRouteFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    const handleOnline = () => setIsNetworkOnline(true);
    const handleOffline = () => setIsNetworkOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const toggleOfflineMode = useCallback(() => {
    setPersisted((prev) => ({ ...prev, offlineModeOverride: !prev.offlineModeOverride }));
  }, []);

  useEffect(() => {
    if (!isSpeechSupported()) return;
    // Trigger browser voice list discovery
    const loadVoices = () => window.speechSynthesis.getVoices();
    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      stopSpeaking();
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
    };
  }, []);

  const navigate = useCallback((next: PageRoute) => {
    setRoute((prev) => {
      if (prev !== next) {
        setRouteHistory((hist) => [...hist.slice(-15), prev]);
      }
      return next;
    });
    window.location.hash = next === 'home' ? '#/' : `#/${next}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const goBack = useCallback(() => {
    setRouteHistory((hist) => {
      if (hist.length > 0) {
        const previous = hist[hist.length - 1];
        setRoute(previous);
        window.location.hash = previous === 'home' ? '#/' : `#/${previous}`;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return hist.slice(0, -1);
      }
      setRoute('home');
      window.location.hash = '#/';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return [];
    });
  }, []);

  const setLanguage = useCallback((lang: Language) => {
    stopSpeaking();
    setVoice((prev) => ({
      ...prev,
      isPlaying: false,
      isPaused: false,
      activeId: null,
      language: lang,
      notice: null,
      progressChar: 0,
    }));
    setPersisted((prev) => ({ ...prev, language: lang }));
  }, []);

  const setSelectedLocation = useCallback((next: SelectedLocationRef) => {
    setPersisted((prev) => ({ ...prev, selected: next }));
  }, []);

  const location = useMemo(
    () => findLocationById(persisted.selected.locationId),
    [persisted.selected.locationId]
  );

  const locationDisplayName = useMemo(() => {
    const lang = persisted.language;
    const block = location.blocks.find((b) => b.id === persisted.selected.blockId);
    const village = block?.villages.find((v) => v.id === persisted.selected.villageId);
    const parts = [location.district[lang], location.state[lang]];
    if (village) return `${village.name[lang]}, ${block?.name[lang]}, ${location.district[lang]}`;
    if (block) return `${block.name[lang]}, ${location.district[lang]}, ${location.state[lang]}`;
    return parts.join(', ');
  }, [location, persisted.selected, persisted.language]);

  const analysis = useMemo(() => analyseLocationWater(location), [location]);
  const recommendations = useMemo(
    () => generateRecommendations(location, analysis),
    [location, analysis]
  );

  const toggleSaveSolution = useCallback(
    (solutionId: string) => {
      setPersisted((prev) => {
        const exists = prev.savedSolutions.find(
          (r) => r.solutionId === solutionId && r.locationId === prev.selected.locationId
        );
        if (exists) {
          return {
            ...prev,
            savedSolutions: prev.savedSolutions.filter(
              (r) => !(r.solutionId === solutionId && r.locationId === prev.selected.locationId)
            ),
          };
        }
        return {
          ...prev,
          savedSolutions: [
            {
              solutionId,
              locationId: prev.selected.locationId,
              status: 'saved',
              updatedAt: new Date().toISOString().slice(0, 10),
            },
            ...prev.savedSolutions,
          ],
        };
      });
    },
    []
  );

  const updateSolutionStatus = useCallback((solutionId: string, status: SolutionStatus) => {
    setPersisted((prev) => {
      const idx = prev.savedSolutions.findIndex(
        (r) => r.solutionId === solutionId && r.locationId === prev.selected.locationId
      );
      if (idx === -1) {
        return {
          ...prev,
          savedSolutions: [
            {
              solutionId,
              locationId: prev.selected.locationId,
              status,
              updatedAt: new Date().toISOString().slice(0, 10),
            },
            ...prev.savedSolutions,
          ],
        };
      }
      const next = [...prev.savedSolutions];
      next[idx] = { ...next[idx], status, updatedAt: new Date().toISOString().slice(0, 10) };
      return { ...prev, savedSolutions: next };
    });
  }, []);

  const getSavedRecord = useCallback(
    (solutionId: string) =>
      persisted.savedSolutions.find(
        (r) => r.solutionId === solutionId && r.locationId === persisted.selected.locationId
      ),
    [persisted.savedSolutions, persisted.selected.locationId]
  );

  const addProgressEntry = useCallback((entry: Omit<ProgressEntry, 'id'>) => {
    const newEntry: ProgressEntry = {
      ...entry,
      id: `prog-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    setPersisted((prev) => ({
      ...prev,
      progressEntries: [newEntry, ...prev.progressEntries],
    }));
  }, []);

  const updateProgressEntryStatus = useCallback((id: string, status: SolutionStatus) => {
    setPersisted((prev) => ({
      ...prev,
      progressEntries: prev.progressEntries.map((e) => (e.id === id ? { ...e, status } : e)),
    }));
  }, []);

  const deleteProgressEntry = useCallback((id: string) => {
    setPersisted((prev) => ({
      ...prev,
      progressEntries: prev.progressEntries.filter((e) => e.id !== id),
    }));
  }, []);

  const loadSampleProgressEntries = useCallback(() => {
    const today = new Date().toISOString().slice(0, 10);
    const samples: ProgressEntry[] = [
      {
        id: `demo-1-${Date.now()}`,
        locationId: location.id,
        locationLabel: locationDisplayName,
        category: 'water_conservation',
        title:
          persisted.language === 'hi'
            ? 'सार्वजनिक हैंडपंप चबूतरे के रिसाव की जाँच (उदाहरण)'
            : 'Standpost tap & handpump leak walk-through (Example)',
        status: 'completed',
        verification: 'user_reported',
        evidenceNote:
          persisted.language === 'hi'
            ? 'स्व-घोषित प्रदर्शन प्रविष्टि'
            : 'Self-reported demonstration entry',
        reportedObservation:
          persisted.language === 'hi'
            ? 'दो टपकते नलों के वॉशर बदले गए। वास्तविक बचत अभी मापी नहीं गई है।'
            : 'Replaced washers on two dripping taps. Actual water saved has not been metered yet.',
        date: today,
        isDemoSample: true,
      },
      {
        id: `demo-2-${Date.now() + 1}`,
        locationId: location.id,
        locationLabel: locationDisplayName,
        category: 'pond_restoration',
        title:
          persisted.language === 'hi'
            ? 'ग्राम तालाब जल-मार्ग सफाई प्रस्ताव (उदाहरण)'
            : 'Village pond feeder-channel clearing proposal (Example)',
        status: 'planned',
        verification: 'officially_recorded',
        evidenceNote:
          persisted.language === 'hi'
            ? 'उदाहरण: ग्राम सभा बैठक कार्यवृत्त संदर्भ'
            : 'Example: Draft Gram Sabha resolution reference',
        reportedObservation:
          persisted.language === 'hi'
            ? 'मानसून से पहले मिट्टी व प्लास्टिक हटाने की योजना बनाई गई है।'
            : 'Scheduled silt and plastic clearing before monsoon onset; awaiting local clearance.',
        date: today,
        isDemoSample: true,
      },
    ];
    setPersisted((prev) => ({
      ...prev,
      progressEntries: [...samples, ...prev.progressEntries],
    }));
  }, [location.id, locationDisplayName, persisted.language]);

  const speakText = useCallback(
    (id: string, title: string, text: string) => {
      const t = TRANSLATIONS[persisted.language];
      if (!isSpeechSupported()) {
        setVoice((prev) => ({
          ...prev,
          isSupported: false,
          isPlaying: false,
          isPaused: false,
          activeId: id,
          title,
          text,
          notice: t.voice.unavailable,
        }));
        return;
      }

      stopSpeaking();
      const { voice: preferredVoice, exactMatch } = findPreferredVoice(persisted.language);
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = persisted.language === 'hi' ? 'hi-IN' : 'en-IN';
      utterance.rate = 0.94;
      utterance.pitch = 1;
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      const notice = exactMatch
        ? null
        : persisted.language === 'hi'
          ? t.voice.noHindiVoice
          : t.voice.noEnglishVoice;

      utterance.onboundary = (event) => {
        if (typeof event.charIndex === 'number') {
          setVoice((prev) => ({ ...prev, progressChar: event.charIndex }));
        }
      };

      utterance.onend = () => {
        setVoice((prev) => ({
          ...prev,
          isPlaying: false,
          isPaused: false,
          progressChar: 0,
        }));
      };

      utterance.onerror = () => {
        setVoice((prev) => ({
          ...prev,
          isPlaying: false,
          isPaused: false,
          progressChar: 0,
        }));
      };

      setVoice({
        isSupported: true,
        isPlaying: true,
        isPaused: false,
        activeId: id,
        title,
        text,
        language: persisted.language,
        notice,
        progressChar: 0,
      });

      window.speechSynthesis.speak(utterance);
    },
    [persisted.language]
  );

  const pauseVoice = useCallback(() => {
    pauseSpeaking();
    setVoice((prev) => ({ ...prev, isPaused: true, isPlaying: false }));
  }, []);

  const resumeVoice = useCallback(() => {
    resumeSpeaking();
    setVoice((prev) => ({ ...prev, isPaused: false, isPlaying: true }));
  }, []);

  const stopVoice = useCallback(() => {
    stopSpeaking();
    setVoice((prev) => ({
      ...prev,
      isPlaying: false,
      isPaused: false,
      activeId: null,
      notice: null,
      progressChar: 0,
    }));
  }, []);

  const value: AppContextValue = {
    language: persisted.language,
    setLanguage,
    t: TRANSLATIONS[persisted.language],
    route,
    navigate,
    goBack,
    canGoBack: routeHistory.length > 0 || route !== 'home',
    selected: persisted.selected,
    setSelectedLocation,
    location,
    locationDisplayName,
    analysis,
    recommendations,
    isLocationModalOpen,
    openLocationModal: () => setIsLocationModalOpen(true),
    closeLocationModal: () => setIsLocationModalOpen(false),
    savedSolutions: persisted.savedSolutions,
    toggleSaveSolution,
    updateSolutionStatus,
    getSavedRecord,
    progressEntries: persisted.progressEntries,
    addProgressEntry,
    updateProgressEntryStatus,
    deleteProgressEntry,
    loadSampleProgressEntries,
    voice,
    speakText,
    pauseVoice,
    resumeVoice,
    stopVoice,
    isNetworkOnline,
    offlineModeOverride: persisted.offlineModeOverride,
    isOffline: persisted.offlineModeOverride || !isNetworkOnline,
    toggleOfflineMode,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
