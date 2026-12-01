"use client";

import { BOOK_CHAPTERS, TOTAL_BOOK_PAGES } from "@/data/book";
import {
	type ChapterBadgeInfo,
	INITIAL_TRAVELER_TITLE,
	getBadgeForChapter,
	pickRandomTitleForChapter,
} from "@/data/progression";
import {
	type ReactNode,
	createContext,
	useCallback,
	useContext,
	useEffect,
	useRef,
	useState,
} from "react";

export type ReaderPaperTheme = "parchment" | "sepia" | "night" | "auto";
export type ReaderLineHeight = "compact" | "comfortable" | "airy";
export type ReaderFontFamily = "serif" | "sans";
export type ReaderTextAlign = "justify" | "left";

export interface ReaderPrefs {
	theme: ReaderPaperTheme;
	fontSize: number;
	lineHeight: ReaderLineHeight;
	fontFamily: ReaderFontFamily;
	textAlign: ReaderTextAlign;
}

export interface TribeProfile {
	welcomeSeen: boolean;
	currentTitle: string;
	unlockedTitles: string[];
	completedChapters: string[];
	chapterTitles: Record<string, string>;
	visitedPages: number[];
}

export interface PendingBadgeReward {
	badge: ChapterBadgeInfo;
	earnedTitle: string;
}

export const DEFAULT_READER_PREFS: ReaderPrefs = {
	theme: "parchment",
	fontSize: 1.12,
	lineHeight: "comfortable",
	fontFamily: "serif",
	textAlign: "justify",
};

const DEFAULT_TRIBE_PROFILE: TribeProfile = {
	welcomeSeen: false,
	currentTitle: INITIAL_TRAVELER_TITLE,
	unlockedTitles: [INITIAL_TRAVELER_TITLE],
	completedChapters: [],
	chapterTitles: {},
	visitedPages: [],
};

const READER_PREFS_KEY = "ta-reader-prefs";
const TRIBE_PROFILE_KEY = "ta-tribe-profile";

interface GhibliContextValue {
	savedPage: number;
	setSavedPage: (page: number) => void;
	recordPageVisit: (page: number) => void;
	showToast: (message: string) => void;
	copyText: (text: string, successMessage: string) => void;
	toastMessage: string;
	toastVisible: boolean;
	readerPrefs: ReaderPrefs;
	updateReaderPrefs: (patch: Partial<ReaderPrefs>) => void;
	resetReaderPrefs: () => void;
	readerSettingsOpen: boolean;
	openReaderSettings: () => void;
	closeReaderSettings: () => void;
	profile: TribeProfile;
	profileHydrated: boolean;
	splashReadyPath: string | null;
	setSplashReadyPath: (path: string | null) => void;
	splashDone: boolean;
	markSplashDone: () => void;
	dismissWelcome: () => void;
	selectTitle: (title: string) => void;
	pendingReward: PendingBadgeReward | null;
	dismissReward: () => void;
}

const GhibliContext = createContext<GhibliContextValue | null>(null);

export function GhibliProvider({ children }: { children: ReactNode }) {
	const [savedPage, setSavedPageState] = useState(0);
	const [toastMessage, setToastMessage] = useState("");
	const [toastVisible, setToastVisible] = useState(false);
	const [readerPrefs, setReaderPrefs] = useState<ReaderPrefs>(DEFAULT_READER_PREFS);
	const [readerSettingsOpen, setReaderSettingsOpen] = useState(false);
	const [profile, setProfile] = useState<TribeProfile>(DEFAULT_TRIBE_PROFILE);
	const [profileHydrated, setProfileHydrated] = useState(false);
	const [splashReadyPath, setSplashReadyPath] = useState<string | null>(null);
	const [pendingReward, setPendingReward] = useState<PendingBadgeReward | null>(null);
	const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	const splashDone = splashReadyPath !== null;
	const markSplashDone = useCallback(() => {
		if (typeof window !== "undefined") {
			setSplashReadyPath(window.location.pathname);
		}
	}, []);

	useEffect(() => {
		const raw = localStorage.getItem("pagina");
		if (raw !== null) {
			const parsed = Number(raw);
			if (Number.isFinite(parsed) && parsed >= 0 && parsed <= TOTAL_BOOK_PAGES) {
				setSavedPageState(Math.round(parsed));
			}
		}

		try {
			const storedPrefs = localStorage.getItem(READER_PREFS_KEY);
			if (storedPrefs) {
				const parsed = JSON.parse(storedPrefs) as Partial<ReaderPrefs>;
				setReaderPrefs((prev) => ({
					...prev,
					...parsed,
					fontSize:
						typeof parsed.fontSize === "number" && Number.isFinite(parsed.fontSize)
							? Math.min(1.5, Math.max(0.88, parsed.fontSize))
							: prev.fontSize,
				}));
			}
		} catch {
			// ignore malformed storage
		}

		try {
			const storedProfile = localStorage.getItem(TRIBE_PROFILE_KEY);
			if (storedProfile) {
				const parsed = JSON.parse(storedProfile) as Partial<TribeProfile>;
				setProfile((prev) => ({
					...prev,
					...parsed,
					unlockedTitles:
						Array.isArray(parsed.unlockedTitles) && parsed.unlockedTitles.length > 0
							? parsed.unlockedTitles
							: prev.unlockedTitles,
					completedChapters: Array.isArray(parsed.completedChapters)
						? parsed.completedChapters
						: prev.completedChapters,
					chapterTitles:
						parsed.chapterTitles && typeof parsed.chapterTitles === "object"
							? parsed.chapterTitles
							: prev.chapterTitles,
					visitedPages: Array.isArray(parsed.visitedPages)
						? parsed.visitedPages
						: prev.visitedPages,
				}));
			}
		} catch {
			// ignore malformed storage
		}
		setProfileHydrated(true);
	}, []);

	const persistProfile = useCallback((next: TribeProfile) => {
		localStorage.setItem(TRIBE_PROFILE_KEY, JSON.stringify(next));
	}, []);

	const setSavedPage = useCallback((page: number) => {
		const clamped = Math.max(0, Math.min(TOTAL_BOOK_PAGES, Math.round(page)));
		setSavedPageState(clamped);
		localStorage.setItem("pagina", String(clamped));
	}, []);

	const recordPageVisit = useCallback(
		(page: number) => {
			const clamped = Math.max(0, Math.min(TOTAL_BOOK_PAGES, Math.round(page)));
			setProfile((prev) => {
				const visitedSet = new Set(prev.visitedPages);
				visitedSet.add(clamped);
				const nextVisited = Array.from(visitedSet).sort((a, b) => a - b);

				// Insígnias só podem ser conquistadas em ordem sequencial (I -> II -> III -> ...)
				const availableChapters = BOOK_CHAPTERS.filter((c) => c.available);
				const nextChapterIdx = prev.completedChapters.length;
				const ch = availableChapters[nextChapterIdx];
				let newlyCompletedChapter: string | null = null;

				if (ch && !prev.completedChapters.includes(ch.number)) {
					const nextCh = availableChapters[nextChapterIdx + 1];
					const startedNextChapter = nextCh ? clamped >= nextCh.startPage : false;
					const finishedLastChapter = !nextCh && clamped >= ch.endPage;

					let visitedAllPages = true;
					for (let p = ch.startPage; p <= ch.endPage; p++) {
						if (!visitedSet.has(p)) {
							visitedAllPages = false;
							break;
						}
					}
					const readIntoChapter = visitedSet.has(ch.endPage) || visitedAllPages;

					if ((startedNextChapter && readIntoChapter) || (finishedLastChapter && visitedAllPages)) {
						newlyCompletedChapter = ch.number;
					}
				}

				if (!newlyCompletedChapter) {
					if (nextVisited.length === prev.visitedPages.length) return prev;
					const updated: TribeProfile = { ...prev, visitedPages: nextVisited };
					persistProfile(updated);
					return updated;
				}

				const badge = getBadgeForChapter(newlyCompletedChapter);
				const earnedTitle = pickRandomTitleForChapter(newlyCompletedChapter);
				const nextCompleted = [...prev.completedChapters, newlyCompletedChapter];
				const nextUnlocked = prev.unlockedTitles.includes(earnedTitle)
					? prev.unlockedTitles
					: [...prev.unlockedTitles, earnedTitle];
				const nextChapterTitles = {
					...prev.chapterTitles,
					[newlyCompletedChapter]: earnedTitle,
				};

				const updated: TribeProfile = {
					...prev,
					currentTitle: earnedTitle,
					unlockedTitles: nextUnlocked,
					completedChapters: nextCompleted,
					chapterTitles: nextChapterTitles,
					visitedPages: nextVisited,
				};
				persistProfile(updated);

				if (badge) {
					queueMicrotask(() => setPendingReward({ badge, earnedTitle }));
				}

				return updated;
			});
		},
		[persistProfile],
	);

	const dismissWelcome = useCallback(() => {
		setProfile((prev) => {
			if (prev.welcomeSeen) return prev;
			const next: TribeProfile = { ...prev, welcomeSeen: true };
			persistProfile(next);
			return next;
		});
	}, [persistProfile]);

	const selectTitle = useCallback(
		(title: string) => {
			setProfile((prev) => {
				if (!prev.unlockedTitles.includes(title)) return prev;
				const next: TribeProfile = { ...prev, currentTitle: title };
				persistProfile(next);
				return next;
			});
		},
		[persistProfile],
	);

	const dismissReward = useCallback(() => setPendingReward(null), []);

	const showToast = useCallback((message: string) => {
		setToastMessage(message);
		setToastVisible(true);
		if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
		toastTimerRef.current = setTimeout(() => {
			setToastVisible(false);
		}, 2400);
	}, []);

	const copyText = useCallback(
		(text: string, successMessage: string) => {
			navigator.clipboard?.writeText(text).catch(() => {});
			showToast(successMessage);
		},
		[showToast],
	);

	const updateReaderPrefs = useCallback((patch: Partial<ReaderPrefs>) => {
		setReaderPrefs((prev) => {
			const next: ReaderPrefs = {
				...prev,
				...patch,
				fontSize:
					patch.fontSize !== undefined
						? Math.min(1.5, Math.max(0.88, Number(patch.fontSize.toFixed(2))))
						: prev.fontSize,
			};
			localStorage.setItem(READER_PREFS_KEY, JSON.stringify(next));
			return next;
		});
	}, []);

	const resetReaderPrefs = useCallback(() => {
		setReaderPrefs(DEFAULT_READER_PREFS);
		localStorage.setItem(READER_PREFS_KEY, JSON.stringify(DEFAULT_READER_PREFS));
		showToast("Preferências de leitura restauradas!");
	}, [showToast]);

	const openReaderSettings = useCallback(() => setReaderSettingsOpen(true), []);
	const closeReaderSettings = useCallback(() => setReaderSettingsOpen(false), []);

	return (
		<GhibliContext.Provider
			value={{
				savedPage,
				setSavedPage,
				recordPageVisit,
				showToast,
				copyText,
				toastMessage,
				toastVisible,
				readerPrefs,
				updateReaderPrefs,
				resetReaderPrefs,
				readerSettingsOpen,
				openReaderSettings,
				closeReaderSettings,
				profile,
				profileHydrated,
				splashReadyPath,
				setSplashReadyPath,
				splashDone,
				markSplashDone,
				dismissWelcome,
				selectTitle,
				pendingReward,
				dismissReward,
			}}
		>
			{children}
		</GhibliContext.Provider>
	);
}

export function useGhibli() {
	const ctx = useContext(GhibliContext);
	if (!ctx) {
		throw new Error("useGhibli must be used within a GhibliProvider");
	}
	return ctx;
}
