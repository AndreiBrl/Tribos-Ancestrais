"use client";

import { useGhibli } from "@/context/GhibliContext";
import { gsap } from "@/lib/gsap";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type LoaderVariant = "runes" | "ember" | "emblem";

const ISLAND_ASSETS = [
	"/ghibli/floating-island.png",
	"/ghibli/magic-orb.png",
	"/ghibli/mini-mushroom.png",
	"/ghibli/mushroom-pipe-cave.png",
	"/ghibli/chinu-ground.png",
	"/ghibli/chinu-pipe-cave.png",
	"/ghibli/chinu-basket.png",
	"/ghibli/flames.png",
	"/ghibli/stone-slab.png",
];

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
	const { splashDone, markSplashDone } = useGhibli();

	const [visible, setVisible] = useState(false);
	const [variant, setVariant] = useState<LoaderVariant>("runes");
	const [progress, setProgress] = useState(0);

	const overlayRef = useRef<HTMLDivElement>(null);
	const contentRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (splashDone) return;

		const params = new URLSearchParams(window.location.search);
		const forcedParam = params.get("loader");
		const hasForced =
			forcedParam === "runes" || forcedParam === "ember" || forcedParam === "emblem";

		const alreadySeen = sessionStorage.getItem("ta-splash-seen") === "1";

		// Só roda na tela inicial (ou se forçado por ?loader=) e uma vez por sessão
		if ((pathname !== "/" && !hasForced) || (alreadySeen && !hasForced)) {
			markSplashDone();
			return;
		}

		const chosen: LoaderVariant = hasForced
			? forcedParam
			: VARIANTS[Math.floor(Math.random() * VARIANTS.length)];
		setVariant(chosen);
		setVisible(true);

		let cancelled = false;
		let loadedCount = 0;
		const total = ISLAND_ASSETS.length;

		const minTimer = new Promise<void>((resolve) => {
			window.setTimeout(resolve, 1150);
		});

		const maxTimer = new Promise<void>((resolve) => {
			window.setTimeout(resolve, 3400);
		});

		const assetsDone = Promise.all(
			ISLAND_ASSETS.map((src) =>
				preloadImage(src).then(() => {
					if (cancelled) return;
					loadedCount += 1;
					setProgress(Math.round((loadedCount / total) * 100));
				}),
			),
		).then(() => {});

		Promise.all([minTimer, Promise.race([assetsDone, maxTimer])]).then(() => {
			if (cancelled) return;
			setProgress(100);
			sessionStorage.setItem("ta-splash-seen", "1");

			// Dispara a revelação suave da ilha simultaneamente ao fade-out do splash
			markSplashDone();

			const overlayEl = overlayRef.current;
			const contentEl = contentRef.current;

			if (overlayEl && contentEl) {
				const tl = gsap.timeline({
					onComplete: () => {
						setVisible(false);
					},
				});
				tl.to(
					contentEl,
					{ opacity: 0, y: -14, scale: 0.97, duration: 0.75, ease: "power2.inOut" },
					0.1,
				).to(overlayEl, { opacity: 0, duration: 0.85, ease: "power2.inOut" }, 0.18);
			} else {
				setVisible(false);
			}
		});

		return () => {
			cancelled = true;
		};
	}, [pathname, splashDone, markSplashDone]);

	// Pré-carregamento silencioso das artes das outras telas após a ilha aparecer
	useEffect(() => {
		if (!splashDone) return;
		const timer = window.setTimeout(() => {
			for (const src of SECONDARY_ASSETS) {
				const img = new window.Image();
				img.decoding = "async";
				img.src = src;
			}
		}, 1200);
		return () => window.clearTimeout(timer);
	}, [splashDone]);

	if (!visible) return null;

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

				{/* Variação 1: Runas tribais acendendo em arco */}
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

				{/* Variação 2: Trilha orgânica com brasa correndo na ponta */}
				{variant === "ember" && (
					<div className="splash-widget-ember" aria-hidden="true">
						<div className="splash-ember-track">
							<div className="splash-ember-fill" style={{ width: `${Math.max(12, progress)}%` }}>
								<span className="splash-ember-spark" />
							</div>
						</div>
					</div>
				)}

				{/* Variação 3: Emblema tribal girando suavemente com aura */}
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
