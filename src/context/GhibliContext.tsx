"use client";

import { TOTAL_BOOK_PAGES } from "@/data/book";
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

export const DEFAULT_READER_PREFS: ReaderPrefs = {
	theme: "parchment",
	fontSize: 1.12,
	lineHeight: "comfortable",
	fontFamily: "serif",
	textAlign: "justify",
};

const READER_PREFS_KEY = "ta-reader-prefs";

interface GhibliContextValue {
	savedPage: number;
	setSavedPage: (page: number) => void;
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
}

const GhibliContext = createContext<GhibliContextValue | null>(null);

export function GhibliProvider({ children }: { children: ReactNode }) {
	const [savedPage, setSavedPageState] = useState(0);
	const [toastMessage, setToastMessage] = useState("");
	const [toastVisible, setToastVisible] = useState(false);
	const [readerPrefs, setReaderPrefs] = useState<ReaderPrefs>(DEFAULT_READER_PREFS);
	const [readerSettingsOpen, setReaderSettingsOpen] = useState(false);
	const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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
	}, []);

	const setSavedPage = useCallback((page: number) => {
		const clamped = Math.max(0, Math.min(TOTAL_BOOK_PAGES, Math.round(page)));
		setSavedPageState(clamped);
		localStorage.setItem("pagina", String(clamped));
	}, []);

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
