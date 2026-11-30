"use client";

import { ProfileAvatarIcon } from "@/components/ui/ProfileAvatarIcon";
import { useGhibli } from "@/context/GhibliContext";
import { BOOK_CHAPTERS } from "@/data/book";
import Link from "next/link";
import { useEffect, useState } from "react";

function formatChapterTitle(title: string) {
	const words = title.trim().split(/\s+/);
	if (words.length < 3) return title;
	const splitIdx = Math.ceil(words.length / 2);
	return (
		<>
			{words.slice(0, splitIdx).join(" ")}
			<br />
			{words.slice(splitIdx).join(" ")}
		</>
	);
}

export default function CapitulosPage() {
	const { savedPage, showToast, openReaderSettings, profile } = useGhibli();
	const [loadedCards, setLoadedCards] = useState<Record<string, boolean>>({});

	useEffect(() => {
		let cancelled = false;
		BOOK_CHAPTERS.forEach((ch, idx) => {
			const img = new window.Image();
			const markReady = () => {
				if (cancelled) return;
				setLoadedCards((prev) => (prev[ch.number] ? prev : { ...prev, [ch.number]: true }));
			};
			img.onload = markReady;
			img.onerror = markReady;
			img.src = `/ghibli/card-${idx + 1}.png`;
			if (img.complete && img.naturalWidth > 0) {
				markReady();
			}
		});
		return () => {
			cancelled = true;
		};
	}, []);

	return (
		<section className="screen screen-chapters active" data-screen="capitulos">
			<div className="chapters-shell">
				<header className="chapters-topbar is-centered">
					<Link href="/" className="ghibli-back-btn" aria-label="Voltar para a ilha">
						<svg
							viewBox="0 0 24 24"
							width="16"
							height="16"
							fill="none"
							stroke="currentColor"
							strokeWidth="2.2"
							strokeLinecap="round"
							strokeLinejoin="round"
							aria-hidden="true"
						>
							<path d="M15 18l-6-6 6-6" />
						</svg>
						<span>Ilha</span>
					</Link>

					<div className="chapters-heading">
						<h2>Capítulos</h2>
					</div>

					<div className="chapters-right-actions">
						<Link
							href="/perfil"
							className="ghibli-gear-btn"
							aria-label={`Perfil do viajante — ${profile.currentTitle}`}
							title={`Perfil: ${profile.currentTitle}`}
						>
							<ProfileAvatarIcon size={22} />
						</Link>

						<button
							type="button"
							className="ghibli-gear-btn"
							onClick={openReaderSettings}
							aria-label="Personalizar leitura"
							title="Personalizar leitura"
						>
							<svg
								viewBox="0 0 24 24"
								width="22"
								height="22"
								fill="none"
								stroke="currentColor"
								strokeWidth="2"
								strokeLinecap="round"
								strokeLinejoin="round"
								aria-hidden="true"
							>
								<circle cx="12" cy="12" r="3.2" />
								<path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.79 1.02 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
							</svg>
						</button>
					</div>
				</header>

				<div className="chapters-grid" id="chapters-grid">
					{BOOK_CHAPTERS.map((ch, idx) => {
						const cardUrl = `/ghibli/card-${idx + 1}.png`;
						const isReady = Boolean(loadedCards[ch.number]);
						const isReading = ch.available && savedPage >= ch.startPage && savedPage <= ch.endPage;
						const isDone = ch.available && savedPage > ch.endPage;
						const badge = !ch.available
							? "Em breve"
							: isReading
								? "Em leitura"
								: isDone
									? "Lido"
									: "";

						if (!ch.available) {
							return (
								<button
									key={ch.number}
									type="button"
									className={`ghibli-card is-locked${isReady ? " is-card-ready" : ""}`}
									data-chapter={ch.number}
									style={{ backgroundImage: `url('${cardUrl}')` }}
									onClick={() => showToast(`Capítulo ${ch.number} ainda está sendo escrito!`)}
								>
									<span className="card-inner">
										<span className="card-num">{ch.number}</span>
										<strong className="card-title">{formatChapterTitle(ch.title)}</strong>
										{badge && <span className="card-badge">{badge}</span>}
									</span>
								</button>
							);
						}

						return (
							<Link
								key={ch.number}
								href={`/leitura?page=${ch.startPage}`}
								className={`ghibli-card ghibli-card-link${isReading ? " is-current" : ""}${isReady ? " is-card-ready" : ""}`}
								data-chapter={ch.number}
								style={{ backgroundImage: `url('${cardUrl}')` }}
							>
								<span className="card-inner">
									<span className="card-num">{ch.number}</span>
									<strong className="card-title">{formatChapterTitle(ch.title)}</strong>
									{badge && <span className="card-badge">{badge}</span>}
								</span>
							</Link>
						);
					})}
				</div>
			</div>
		</section>
	);
}
