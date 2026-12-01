"use client";

import { useGhibli } from "@/context/GhibliContext";
import { gsap } from "@/lib/gsap";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type LoaderVariant = "runes" | "ember" | "emblem";

export const SPLASH_ROUTE_ASSETS: Record<string, string[]> = {
	"/": [
		"/ghibli/floating-island.png",
		"/ghibli/magic-orb.png",
		"/ghibli/mini-mushroom.png",
		"/ghibli/mushroom-pipe-cave.png",
		"/ghibli/chinu-ground.png",
		"/ghibli/chinu-pipe-cave.png",
		"/ghibli/chinu-basket.png",
		"/ghibli/flames.png",
		"/ghibli/stone-slab.png",
	],
	"/sobre": ["/img/perfil.png", "/ghibli/author-wreath.png", "/ghibli/author-spirit.png"],
	"/apoie": ["/ghibli/support-hearth.png", "/ghibli/organic-divider.png"],
	"/capitulos": [
		"/ghibli/card-1.png",
		"/ghibli/card-2.png",
		"/ghibli/card-3.png",
		"/ghibli/card-4.png",
		"/ghibli/card-5.png",
		"/ghibli/card-6.png",
		"/ghibli/card-7.png",
		"/ghibli/card-8.png",
		"/ghibli/card-9.png",
		"/ghibli/card-10.png",
		"/ghibli/card-11.png",
	],
	"/leitura": ["/ghibli/menu-tab.png", "/img/capaEdit.png"],
};

export function routeNeedsSplash(pathname: string): boolean {
	if (typeof window !== "undefined") {
		const forced = new URLSearchParams(window.location.search).get("loader");
		if (forced === "runes" || forced === "ember" || forced === "emblem") return true;
		if (pathname === "/leitura") {
			return sessionStorage.getItem("ta-leitura-splash") !== "1";
		}
	}
	return Boolean(SPLASH_ROUTE_ASSETS[pathname]);
}

const SECONDARY_ASSETS = [
	"/ghibli/card-1.png",
	"/ghibli/card-2.png",
	"/ghibli/card-3.png",
	"/ghibli/card-4.png",
	"/ghibli/card-5.png",
	"/ghibli/card-6.png",
	"/ghibli/card-7.png",
	"/ghibli/card-8.png",
	"/ghibli/card-9.png",
	"/ghibli/card-10.png",
	"/ghibli/card-11.png",
	"/ghibli/author-wreath.png",
	"/ghibli/author-spirit.png",
	"/ghibli/support-hearth.png",
	"/ghibli/organic-divider.png",
	"/ghibli/menu-tab.png",
];

const VARIANTS: LoaderVariant[] = ["runes", "ember", "emblem"];
const RUNES_GLYPHS = ["◇", "⟐", "✦", "⟐", "◇"];

function preloadImage(src: string): Promise<void> {
	return new Promise((resolve) => {
		const img = new window.Image();
		img.onload = () => {
			if (typeof img.decode === "function") {
				img
					.decode()
					.then(() => resolve())
					.catch(() => resolve());
			} else {
				resolve();
			}
		};
		img.onerror = () => resolve();
		img.src = src;
	});
}

export function IslandSplashLoader() {
	const pathname = usePathname();
	const { splashReadyPath, setSplashReadyPath } = useGhibli();

	const [fadingOut, setFadingOut] = useState(false);
	const [variant, setVariant] = useState<LoaderVariant>("runes");
	const [progress, setProgress] = useState(0);

	const overlayRef = useRef<HTMLDivElement>(null);
	const contentRef = useRef<HTMLDivElement>(null);
	const secondaryPrefetchedRef = useRef(false);

	// Síncrono no render: já nasce visível no exato frame da troca de rota (zero flash!)
	const needsSplashNow = routeNeedsSplash(pathname) && splashReadyPath !== pathname;
	const showOverlay = needsSplashNow || fadingOut;

	useEffect(() => {
		const params = new URLSearchParams(window.location.search);
		const forcedParam = params.get("loader");
		const hasForced =
			forcedParam === "runes" || forcedParam === "ember" || forcedParam === "emblem";

		if (!routeNeedsSplash(pathname)) {
			setFadingOut(false);
			setSplashReadyPath(pathname);
			return;
		}

		const chosen: LoaderVariant = hasForced
			? forcedParam
			: VARIANTS[Math.floor(Math.random() * VARIANTS.length)];
		setVariant(chosen);
		setProgress(0);
		setFadingOut(false);

		if (overlayRef.current) gsap.set(overlayRef.current, { opacity: 1 });
		if (contentRef.current) gsap.set(contentRef.current, { opacity: 1, y: 0, scale: 1 });

		let cancelled = false;
		const list = SPLASH_ROUTE_ASSETS[pathname] ?? SPLASH_ROUTE_ASSETS["/"];
		let loadedCount = 0;
		const total = list.length;

		const minTimer = new Promise<void>((resolve) => {
			window.setTimeout(resolve, pathname === "/" ? 1000 : 800);
		});

		const maxTimer = new Promise<void>((resolve) => {
			window.setTimeout(resolve, 3000);
		});

		const assetsDone = Promise.all(
			list.map((src) =>
				preloadImage(src).then(() => {
					if (cancelled) return;
					loadedCount += 1;
					setProgress(Math.round((loadedCount / total) * 100));
				}),
			),
		).then(() => {});

		Promise.all([minTimer, Promise.race([assetsDone, maxTimer])]).then(() => {
			if (cancelled) return;
			if (pathname === "/leitura") {
				sessionStorage.setItem("ta-leitura-splash", "1");
			}
			setProgress(100);
			setFadingOut(true);
			setSplashReadyPath(pathname);

			const overlayEl = overlayRef.current;
			const contentEl = contentRef.current;

			if (overlayEl && contentEl) {
				const tl = gsap.timeline({
					onComplete: () => {
						setFadingOut(false);
					},
				});
				tl.to(
					contentEl,
					{ opacity: 0, y: -14, scale: 0.97, duration: 0.65, ease: "power2.inOut" },
					0.06,
				).to(overlayEl, { opacity: 0, duration: 0.75, ease: "power2.inOut" }, 0.14);
			} else {
				setFadingOut(false);
			}
		});

		return () => {
			cancelled = true;
		};
	}, [pathname, setSplashReadyPath]);

	// Pré-carregamento silencioso das artes das outras telas (1 vez)
	useEffect(() => {
		if (!splashReadyPath || secondaryPrefetchedRef.current) return;
		secondaryPrefetchedRef.current = true;
		const timer = window.setTimeout(() => {
			for (const src of SECONDARY_ASSETS) {
				const img = new window.Image();
				img.decoding = "async";
				img.src = src;
			}
		}, 1200);
		return () => window.clearTimeout(timer);
	}, [splashReadyPath]);

	if (!showOverlay) return null;

	const litRunes = Math.max(1, Math.round((progress / 100) * RUNES_GLYPHS.length));

	return (
		<div
			ref={overlayRef}
			className="splash-loader-overlay"
			aria-live="polite"
			aria-label="Carregando Tribos Ancestrais"
		>
			<div ref={contentRef} className="splash-loader-inner">
				<div className="splash-brand">
					<span className="splash-brand-top">TRIBOS</span>
					<span className="splash-brand-bottom">ANCESTRAIS</span>
				</div>

				{variant === "runes" && (
					<div className="splash-widget-runes" aria-hidden="true">
						{RUNES_GLYPHS.map((glyph, idx) => {
							const isLit = idx < litRunes;
							return (
								<span
									key={`rune-${idx}-${glyph}`}
									className={`splash-rune-stone${isLit ? " is-lit" : ""}`}
									style={{ animationDelay: `${idx * 0.16}s` }}
								>
									{glyph}
								</span>
							);
						})}
					</div>
				)}

				{variant === "ember" && (
					<div className="splash-widget-ember" aria-hidden="true">
						<div className="splash-ember-track">
							<div className="splash-ember-fill" style={{ width: `${Math.max(12, progress)}%` }}>
								<span className="splash-ember-spark" />
							</div>
						</div>
					</div>
				)}

				{variant === "emblem" && (
					<div className="splash-widget-emblem" aria-hidden="true">
						<span className="splash-emblem-aura" />
						<svg
							className="splash-emblem-ring"
							viewBox="0 0 80 80"
							fill="none"
							xmlns="http://www.w3.org/2000/svg"
						>
							<title>Emblema tribal</title>
							<circle
								cx="40"
								cy="40"
								r="33"
								stroke="rgba(250, 243, 220, 0.35)"
								strokeWidth="1.2"
								strokeDasharray="4 6"
							/>
							<circle
								cx="40"
								cy="40"
								r="24"
								stroke="rgba(255, 224, 148, 0.72)"
								strokeWidth="1.4"
								strokeDasharray="16 8"
							/>
							<path
								d="M40 12 L44 20 L40 24 L36 20 Z M40 68 L44 60 L40 56 L36 60 Z M12 40 L20 44 L24 40 L20 36 Z M68 40 L60 44 L56 40 L60 36 Z"
								fill="rgba(255, 228, 162, 0.85)"
							/>
						</svg>
						<span className="splash-emblem-core" />
					</div>
				)}
			</div>
		</div>
	);
}
